"use server";
import { db } from "@/lib/db";

export async function submitReview(_: unknown, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  const token = String(form.get("token") ?? "");
  const rating = Number(form.get("rating"));
  if (!token || !Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "rating" };
  const comment = String(form.get("comment") ?? "").trim().slice(0, 2000);
  const { data, error } = await db().from("reviews")
    .update({ rating, comment, consent_publish: form.get("consent") === "on", submitted_at: new Date().toISOString() })
    .eq("token", token).is("submitted_at", null).select("id");
  if (error) return { error: "generic" };
  if (!data?.length) return { error: "already" };
  return { ok: true };
}
