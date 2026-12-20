import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { db, dbConfigured } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function Cancel({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ b?: string }> }) {
  const { lang } = await params;
  const { b } = await searchParams;
  if (!isLang(lang)) notFound();
  // Frees the slot straight away instead of waiting for the 30-minute hold to end
  if (b && /^[0-9a-f-]{36}$/.test(b) && dbConfigured()) {
    const { data } = await db().from("bookings").select("stripe_session_id,status").eq("id", b).maybeSingle();
    if (data?.status === "pending") {
      // If Stripe refuses to expire the session (e.g. it was paid after all), leave the booking alone
      const expired = data.stripe_session_id
        ? await stripe().checkout.sessions.expire(data.stripe_session_id).then(() => true, () => false)
        : true;
      if (expired) await db().from("bookings").update({ status: "cancelled" }).eq("id", b).eq("status", "pending");
    }
  }
  const d = t(lang).booking;
  return (
    <section className="section"><div className="narrow center">
      <h1>{d.cancelTitle}</h1>
      <p className="muted">{d.cancelText}</p>
      <Link className="btn" href={`/${lang}/book`}>{d.again}</Link>
    </div></section>
  );
}
