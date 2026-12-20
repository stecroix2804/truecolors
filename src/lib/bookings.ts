import "server-only";
import { db, siteUrl } from "./db";
import { getSettings } from "./data";
import { sendEmail, escapeHtml } from "./email";
import { stripe } from "./stripe";
import { vatIncluded, euros } from "./money";
import { formatDateTime } from "./time";
import { t } from "./i18n";
import type { Booking, Client, Service } from "./types";

/**
 * Called once payment has succeeded (or directly for a free booking).
 * Safe to call several times: only a pending booking is confirmed.
 */
export async function confirmBooking(bookingId: string, paymentIntent: string | null): Promise<void> {
  const { data: booking } = await db().from("bookings").select("*").eq("id", bookingId).maybeSingle<Booking>();
  if (!booking || booking.status !== "pending") return;

  // Rare case: the hold expired and someone else took the slot meanwhile. Refund and cancel.
  const { data: clash } = await db().from("bookings").select("id")
    .in("status", ["confirmed", "completed"]).neq("id", booking.id)
    .lt("starts_at", booking.ends_at).gt("ends_at", booking.starts_at).limit(1);
  if (clash?.length) {
    if (paymentIntent) await stripe().refunds.create({ payment_intent: paymentIntent }).catch((e) => console.error(e));
    await db().from("bookings").update({ status: "cancelled", stripe_payment_intent: paymentIntent, refunded: Boolean(paymentIntent) }).eq("id", booking.id);
    const { data: client } = await db().from("clients").select("*").eq("id", booking.client_id).single<Client>();
    if (client) {
      const fr = client.language === "fr";
      await sendEmail(client.email,
        fr ? "Votre réservation n'a pas pu être confirmée" : "Your booking could not be confirmed",
        `<p>${fr ? "Bonjour" : "Hello"} ${escapeHtml(client.first_name)},</p><p>${fr
          ? "Le créneau choisi venait d'être réservé par quelqu'un d'autre. Vous êtes intégralement remboursée. Merci de choisir un autre créneau sur" : "The time you chose had just been booked by someone else. You have been fully refunded. Please choose another time at"} <a href="${siteUrl()}/${client.language}/book">${siteUrl()}</a>.</p>`);
    }
    return;
  }

  const { data: updated } = await db().from("bookings")
    .update({ status: "confirmed", stripe_payment_intent: paymentIntent })
    .eq("id", booking.id).eq("status", "pending").select("id");
  if (!updated?.length) return; // another call confirmed it first

  if (booking.discount_code) await db().rpc("use_discount_code", { p_code: booking.discount_code });

  const [{ data: client }, { data: service }, settings] = await Promise.all([
    db().from("clients").select("*").eq("id", booking.client_id).single<Client>(),
    db().from("services").select("*").eq("id", booking.service_id).single<Service>(),
    getSettings(),
  ]);
  if (!client || !service) return;

  const invoice = await createInvoiceForBooking(booking, client, service, settings.vat_rate);
  const lang = client.language;
  const fr = lang === "fr";
  const when = formatDateTime(booking.starts_at, lang);
  const serviceName = fr ? service.name_fr : service.name_en;
  const invoiceLink = invoice ? `${siteUrl()}/invoice/${invoice.id}?t=${invoice.access_token}&lang=${lang}` : null;

  await sendEmail(client.email,
    fr ? `Votre séance est confirmée – ${when}` : `Your session is confirmed – ${when}`,
    `<p>${fr ? "Bonjour" : "Hello"} ${escapeHtml(client.first_name)},</p>
     <p>${fr ? "Merci pour votre réservation ! Voici le récapitulatif :" : "Thank you for your booking! Here is your summary:"}</p>
     <p><strong>${escapeHtml(serviceName)}</strong><br>${when}<br>${fr ? "Montant payé" : "Amount paid"} : ${euros(booking.total_cents, lang)}</p>
     ${settings.address ? `<p>${fr ? "Adresse" : "Address"} : ${escapeHtml(settings.address)}</p>` : ""}
     ${invoiceLink ? `<p><a href="${invoiceLink}">${fr ? "Voir ma facture" : "View my invoice"}</a></p>` : ""}
     <p><strong>${t(lang).policy.prepTitle}</strong><br>${t(lang).policy.prep}</p>
     <p><strong>${t(lang).policy.cancelTitle}</strong><br>${t(lang).policy.cancel}</p>
     <p>${fr ? "Pour toute question, répondez simplement à cet e-mail." : "Any questions? Just reply to this email."}</p>
     <p>Katerina – True Colors by Kat</p>`,
    settings.email);

  await sendEmail(settings.email,
    `New booking: ${client.first_name} ${client.last_name} – ${formatDateTime(booking.starts_at, "en")}`,
    `<p><strong>${escapeHtml(service.name_en || service.name_fr)}</strong><br>${formatDateTime(booking.starts_at, "en")}</p>
     <p>${escapeHtml(client.first_name)} ${escapeHtml(client.last_name)}<br>${escapeHtml(client.email)}<br>${escapeHtml(client.phone)}</p>
     ${booking.client_message ? `<p>Message: ${escapeHtml(booking.client_message)}</p>` : ""}
     <p>Paid: ${euros(booking.total_cents, "en")}${booking.discount_code ? ` (code ${escapeHtml(booking.discount_code)})` : ""}</p>`,
    client.email);
}

async function createInvoiceForBooking(booking: Booking, client: Client, service: Service, vatRate: number) {
  const { data: existing } = await db().from("invoices").select("id,access_token").eq("booking_id", booking.id).maybeSingle();
  if (existing) return existing;
  const { data: number, error } = await db().rpc("next_invoice_number");
  if (error) { console.error(error); return null; }
  const { data, error: e2 } = await db().from("invoices").insert({
    number,
    booking_id: booking.id,
    client_id: client.id,
    description: `${client.language === "fr" ? service.name_fr : service.name_en} – ${formatDateTime(booking.starts_at, client.language)}`,
    subtotal_cents: booking.price_cents,
    discount_cents: booking.discount_cents,
    total_cents: booking.total_cents,
    vat_rate: vatRate,
    vat_cents: vatIncluded(booking.total_cents, vatRate),
    paid: true,
  }).select("id,access_token").single();
  if (e2) { console.error(e2); return null; }
  return data;
}

/** Cancels a booking and, if it was paid, refunds the client through Stripe. */
/**
 * Cancels a booking: optional refund, e-mail to the client. The time is offered again
 * on the website (default), or removed from the availability when reopen is false.
 */
export async function cancelBooking(bookingId: string, refund: boolean, reopen = true): Promise<void> {
  const { data: booking } = await db().from("bookings").select("*").eq("id", bookingId).maybeSingle<Booking>();
  if (!booking || booking.status === "cancelled") return;
  let refunded = booking.refunded;
  if (refund && booking.stripe_payment_intent && !booking.refunded) {
    await stripe().refunds.create({ payment_intent: booking.stripe_payment_intent });
    refunded = true;
  }
  await db().from("bookings").update({ status: "cancelled", refunded }).eq("id", bookingId);

  if (!reopen) {
    await db().from("available_slots").delete().gte("starts_at", booking.starts_at).lt("starts_at", booking.ends_at);
  }

  if (booking.status !== "confirmed") return; // nothing was confirmed to the client
  const [{ data: client }, { data: service }, settings] = await Promise.all([
    db().from("clients").select("*").eq("id", booking.client_id).single<Client>(),
    db().from("services").select("*").eq("id", booking.service_id).single<Service>(),
    getSettings(),
  ]);
  if (!client) return;
  const lang = client.language;
  const fr = lang === "fr";
  const when = formatDateTime(booking.starts_at, lang);
  const serviceName = service ? (fr ? service.name_fr || service.name_en : service.name_en || service.name_fr) : "";
  const refundLine = refunded && booking.total_cents > 0
    ? (fr ? `Le montant de ${euros(booking.total_cents, lang)} vous est remboursé sur votre carte ; il apparaîtra d'ici 5 à 10 jours selon votre banque.`
          : `The amount of ${euros(booking.total_cents, lang)} is refunded to your card; it will appear within 5 to 10 days depending on your bank.`)
    : "";
  await sendEmail(client.email,
    fr ? `Votre séance du ${when} est annulée` : `Your session on ${when} is cancelled`,
    `<p>${fr ? "Bonjour" : "Hello"} ${escapeHtml(client.first_name)},</p>
     <p>${fr ? "Votre séance suivante a été annulée :" : "The following session has been cancelled:"}</p>
     <p><strong>${escapeHtml(serviceName)}</strong><br>${when}</p>
     ${refundLine ? `<p>${refundLine}</p>` : ""}
     <p>${fr ? "Vous pouvez réserver une nouvelle date quand vous le souhaitez :" : "You can book a new date whenever you like:"} <a href="${siteUrl()}/${lang}/book">${siteUrl().replace(/^https?:\/\//, "")}/${lang}/book</a></p>
     <p>${fr ? "Pour toute question, répondez simplement à cet e-mail." : "Any questions? Just reply to this email."}</p>
     <p>Katerina – True Colors by Kat</p>`,
    settings.email);
}
