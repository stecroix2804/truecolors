import { NextResponse } from "next/server";
import { db, siteUrl } from "@/lib/db";
import { evaluateDiscount } from "@/lib/data";
import { isSlotFree } from "@/lib/slots";
import { stripe } from "@/lib/stripe";
import { confirmBooking } from "@/lib/bookings";
import { formatDateTime } from "@/lib/time";
import type { Service } from "@/lib/types";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// POST: creates a pending booking and returns the Stripe payment page address.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "generic" }, { status: 400 });
  const lang = body.lang === "en" ? "en" : "fr";
  const firstName = str(body.firstName, 80);
  const lastName = str(body.lastName, 80);
  const email = str(body.email, 200).toLowerCase();
  const phone = str(body.phone, 40);
  const message = str(body.message, 2000);
  const start = str(body.start, 40);
  if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.consent || isNaN(Date.parse(start))) {
    return NextResponse.json({ error: "generic" }, { status: 400 });
  }

  const { data: service } = await db().from("services").select("*").eq("id", str(body.serviceId, 60)).eq("active", true).maybeSingle<Service>();
  if (!service) return NextResponse.json({ error: "generic" }, { status: 400 });
  if (!(await isSlotFree(start, service.duration_minutes))) return NextResponse.json({ error: "taken" }, { status: 409 });

  const discount = body.code ? await evaluateDiscount(str(body.code, 40), service.price_cents) : null;
  const discountCents = discount?.discountCents ?? 0;
  const total = service.price_cents - discountCents;
  // Stripe cannot charge less than €0.50: such a total is treated as free
  const finalTotal = total < 50 ? 0 : total;

  const { data: client, error: ce } = await db().from("clients")
    .upsert({ email, first_name: firstName, last_name: lastName, phone, language: lang }, { onConflict: "email" })
    .select("id").single();
  if (ce || !client) { console.error(ce); return NextResponse.json({ error: "generic" }, { status: 500 }); }

  const startsAt = new Date(start);
  const { data: booking, error: be } = await db().from("bookings").insert({
    client_id: client.id,
    service_id: service.id,
    starts_at: startsAt.toISOString(),
    ends_at: new Date(startsAt.getTime() + service.duration_minutes * 60000).toISOString(),
    status: "pending",
    price_cents: service.price_cents,
    discount_code: discount?.code ?? null,
    discount_cents: service.price_cents - finalTotal,
    total_cents: finalTotal,
    client_message: message,
  }).select("id").single();
  if (be || !booking) { console.error(be); return NextResponse.json({ error: "generic" }, { status: 500 }); }

  const successUrl = `${siteUrl()}/${lang}/book/success`;
  if (finalTotal === 0) {
    await confirmBooking(booking.id, null);
    return NextResponse.json({ url: successUrl });
  }

  const name = lang === "fr" ? service.name_fr : service.name_en;
  let session;
  try {
    session = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: lang,
    customer_email: email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: finalTotal,
        product_data: { name, description: formatDateTime(startsAt.toISOString(), lang) + (discount ? ` · ${discount.code}` : "") },
      },
    }],
    metadata: { booking_id: booking.id },
    payment_intent_data: { metadata: { booking_id: booking.id } },
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    success_url: successUrl,
    cancel_url: `${siteUrl()}/${lang}/book/cancel?b=${booking.id}`,
    });
  } catch (e) {
    console.error("Stripe error:", e);
    // Free the slot again
    await db().from("bookings").update({ status: "cancelled" }).eq("id", booking.id);
    return NextResponse.json({ error: "generic" }, { status: 502 });
  }
  await db().from("bookings").update({ stripe_session_id: session.id }).eq("id", booking.id);
  return NextResponse.json({ url: session.url });
}
