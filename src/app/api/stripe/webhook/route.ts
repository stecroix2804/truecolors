import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { confirmBooking } from "@/lib/bookings";

// Stripe calls this address after each payment. Set it up in Stripe: Developers > Webhooks >
// https://truecolorsbykat.lu/api/stripe/webhook, events checkout.session.completed and checkout.session.expired.
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return NextResponse.json({ error: "not configured" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.booking_id;
    if (bookingId && session.payment_status === "paid") {
      const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
      await confirmBooking(bookingId, pi);
    }
  } else if (event.type === "checkout.session.expired") {
    const bookingId = event.data.object.metadata?.booking_id;
    if (bookingId) await db().from("bookings").update({ status: "cancelled" }).eq("id", bookingId).eq("status", "pending");
  }
  return NextResponse.json({ received: true });
}
