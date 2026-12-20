import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { freeSlots } from "@/lib/slots";
import { addDays } from "@/lib/time";

// GET /api/slots?service=<id>&from=YYYY-MM-DD&days=7 → { "2026-03-14": ["2026-03-14T09:00:00.000Z", ...], ... }
export async function GET(req: Request) {
  const url = new URL(req.url);
  const serviceId = url.searchParams.get("service") || "";
  const from = url.searchParams.get("from") || "";
  const days = Math.min(14, Math.max(1, Number(url.searchParams.get("days")) || 7));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return NextResponse.json({ error: "bad date" }, { status: 400 });

  const { data: service } = await db().from("services").select("duration_minutes,active").eq("id", serviceId).maybeSingle();
  if (!service?.active) return NextResponse.json({ error: "unknown service" }, { status: 404 });

  const dates = Array.from({ length: days }, (_, i) => addDays(from, i));
  const lists = await Promise.all(dates.map((d) => freeSlots(d, service.duration_minutes)));
  return NextResponse.json(Object.fromEntries(dates.map((d, i) => [d, lists[i]])), {
    headers: { "Cache-Control": "no-store" },
  });
}
