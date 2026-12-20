import "server-only";
import { db } from "./db";
import type { DiscountCode, Post, Service, Settings } from "./types";

export async function getSettings(): Promise<Settings> {
  const { data, error } = await db().from("settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return { ...data, vat_rate: Number(data.vat_rate) } as Settings;
}

export async function getActiveServices(): Promise<Service[]> {
  const { data, error } = await db().from("services").select("*").eq("active", true).order("sort_order");
  if (error) throw error;
  return data as Service[];
}

export async function getPublishedPosts(limit?: number): Promise<Post[]> {
  let q = db().from("posts").select("*").eq("published", true).order("published_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data as Post[];
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  const { data } = await db().from("posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  return (data as Post) ?? null;
}

/** Checks a discount code without using it. Returns the discount in cents, or null if the code is not valid. */
export async function evaluateDiscount(rawCode: string, priceCents: number): Promise<{ code: string; discountCents: number } | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const { data } = await db().from("discount_codes").select("*").eq("code", code).maybeSingle();
  const dc = data as DiscountCode | null;
  if (!dc || !dc.active) return null;
  if (dc.expires_at && new Date(dc.expires_at) <= new Date()) return null;
  if (dc.max_uses !== null && dc.uses >= dc.max_uses) return null;
  const discount = dc.kind === "percent" ? Math.round((priceCents * Math.min(dc.value, 100)) / 100) : dc.value;
  return { code, discountCents: Math.min(discount, priceCents) };
}
