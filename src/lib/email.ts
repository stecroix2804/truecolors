import "server-only";

import nodemailer from "nodemailer";

/**
 * Sends an e-mail. Two ways, whichever is set up in Vercel:
 * - Gmail: GMAIL_USER + GMAIL_APP_PASSWORD (a Google "app password"), sent from that Gmail address.
 * - Resend: RESEND_API_KEY, sent from the site's domain (EMAIL_FROM).
 * Resend wins if both are set. With neither, nothing is sent.
 * replyTo makes the recipient's "Reply" go to the right person.
 */
/** Returns null when sent, otherwise a short reason (also logged). */
export async function sendEmail(to: string, subject: string, html: string, replyTo?: string): Promise<string | null> {
  // Copying a code from a phone can bring invisible characters: keep only letters and digits.
  const gmailUser = process.env.GMAIL_USER?.replace(/[^\x21-\x7e]/g, "").toLowerCase();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/[^a-zA-Z0-9]/g, "");
  if (gmailUser && gmailPass && !process.env.RESEND_API_KEY) {
    try {
      const transport = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: gmailUser, pass: gmailPass },
      });
      await transport.sendMail({
        from: `"True Colors by Kat" <${gmailUser}>`,
        to,
        ...(replyTo && replyTo.toLowerCase() !== gmailUser.toLowerCase() ? { replyTo } : {}),
        subject,
        html,
      });
    } catch (e) {
      console.error("E-mail not sent (Gmail):", e);
      const masked = gmailUser.replace(/^(.).*(@.*)$/, "$1…$2");
      return `Gmail: ${e instanceof Error ? e.message : String(e)} [account used: ${masked} (${gmailUser.length} characters), password: ${gmailPass.length} characters, should be 16]`;
    }
    return null;
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return "No e-mail service set up (GMAIL_USER and GMAIL_APP_PASSWORD are missing in Vercel).";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "True Colors by Kat <reservation@truecolorsbykat.lu>",
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      html,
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
