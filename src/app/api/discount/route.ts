import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evaluateDiscount } from "@/lib/data";

// POST { code, serviceId } → { ok, discountCents }
export async function POST(req: Request) {
  const { code, serviceId } = await req.json().catch(() => ({}));
  if (typeof code !== "string" || typeof serviceId !== "string") return NextResponse.json({ ok: false });
  const { data: service } = await db().from("services").select("price_cents").eq("id", serviceId).maybeSingle();
  if (!service) return NextResponse.json({ ok: false });
  const result = await evaluateDiscount(code.slice(0, 40), service.price_cents);
  return NextResponse.json(result ? { ok: true, code: result.code, discountCents: result.discountCents } : { ok: false });
}
