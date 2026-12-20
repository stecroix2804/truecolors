import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { db, dbConfigured } from "@/lib/db";

// Anonymous page-view counter for the admin "Statistics" page.
// No cookie and no IP address is stored: a visitor is a hash that changes every day.
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor/i;

function device(ua: string) {
  if (/ipad|tablet/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return "Tablet";
  if (/mobi|iphone|android/i.test(ua)) return "Mobile";
  return "Computer";
}

function source(ref: string, ownHost: string) {
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "").replace(/^(l|lm|m)\./, "");
    if (!host || host === ownHost.replace(/^www\./, "")) return "";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("facebook")) return "Facebook";
    if (host.startsWith("google.") || host.includes(".google.")) return "Google";
    return host;
  } catch {
    return "";
  }
}

export async function POST(req: Request) {
  if (!dbConfigured()) return new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOTS.test(ua)) return new NextResponse(null, { status: 204 });
  let body: { path?: string; referrer?: string } = {};
  try { body = JSON.parse(await req.text()); } catch { /* ignore */ }
  const path = String(body.path ?? "").slice(0, 200);
  if (!path.startsWith("/") || path.startsWith("/admin")) return new NextResponse(null, { status: 204 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${day}|${ip}|${ua}|${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 16);
  const city = req.headers.get("x-vercel-ip-city");

  await db().from("page_views").insert({
    path,
    referrer: source(String(body.referrer ?? ""), new URL(req.url).hostname),
    country: req.headers.get("x-vercel-ip-country") ?? "",
    city: city ? decodeURIComponent(city) : "",
    device: device(ua),
    visitor,
  });
  return new NextResponse(null, { status: 204 });
}
