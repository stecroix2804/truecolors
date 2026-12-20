import "server-only";
import { randomBytes } from "crypto";
import { db, siteUrl } from "./db";
import { getSettings } from "./data";
import { sendEmail, escapeHtml } from "./email";
import { t } from "./i18n";
import type { Client } from "./types";

/** After a session: creates the review request (once) and e-mails the client a link to rate it. */
export async function requestReview(bookingId: string): Promise<void> {
  const { data: booking } = await db().from("bookings").select("id,client_id").eq("id", bookingId).maybeSingle();
  if (!booking) return;
  const { data: existing } = await db().from("reviews").select("id").eq("booking_id", bookingId).maybeSingle();
  if (existing) return;

  const token = randomBytes(24).toString("base64url");
  const { error } = await db().from("reviews").insert({ booking_id: bookingId, client_id: booking.client_id, token });
  if (error) { console.error(error); return; }

  const [{ data: client }, settings] = await Promise.all([
    db().from("clients").select("*").eq("id", booking.client_id).single<Client>(),
    getSettings(),
  ]);
  if (!client) return;
  const lang = client.language;
  const d = t(lang).review;
  const link = `${siteUrl()}/${lang}/review/${token}`;
  await sendEmail(client.email, d.emailSubject,
    `<p>${lang === "fr" ? "Bonjour" : "Hello"} ${escapeHtml(client.first_name)},</p>
     <p>${d.emailText}</p>
     <p><a href="${link}" style="display:inline-block;background:#24365e;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none">${d.emailButton} ★★★★★</a></p>
     <p>Katerina – True Colors by Kat</p>`,
    settings.email);
}
