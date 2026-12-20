import "server-only";
import { siteUrl } from "./db";

/** Puts the message in a simple branded layout, with who sends it and why (helps keep it out of spam). */
function layout(body: string): string {
  const site = siteUrl();
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f7efeb">
<div style="max-width:560px;margin:0 auto;padding:28px 20px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#24365e">
<div style="font-family:Georgia,serif;font-size:22px;margin-bottom:18px">True Colors by Kat</div>
<div style="background:#fff;border-radius:12px;padding:24px">${body}</div>
<p style="font-size:12px;color:#7a7f8c;margin-top:18px">True Colors by Kat · Colour analysis · Kehlen, Luxembourg<br><a href="${site}" style="color:#7a7f8c">${site.replace(/^https?:\/\//, "")}</a></p>
</div></body></html>`;
}

/** Plain-text version of the HTML, sent alongside it (mail filters prefer both). */
function toText(html: string): string {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "$2: $1")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h\d|li)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Sends an e-mail through Resend (RESEND_API_KEY), from the site's domain (EMAIL_FROM).
 * replyTo makes the recipient's "Reply" go to the right person.
 * Returns null when sent, otherwise a short reason (also logged).
 */
export async function sendEmail(to: string, subject: string, html: string, replyTo?: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "No e-mail service set up (RESEND_API_KEY is missing in Vercel).";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "True Colors by Kat <reservation@truecolorsbykat.lu>",
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      html: layout(html),
      text: toText(html) + "\n\n--\nTrue Colors by Kat · Kehlen, Luxembourg\n" + siteUrl(),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("E-mail not sent:", res.status, text);
    return `Resend ${res.status}: ${text}`;
  }
  return null;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
