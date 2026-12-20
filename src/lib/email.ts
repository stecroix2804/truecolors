import "server-only";

import nodemailer from "nodemailer";

/**
 * Sends an e-mail. Two ways, whichever is set up in Vercel:
 * - Gmail: GMAIL_USER + GMAIL_APP_PASSWORD (a Google "app password"), sent from that Gmail address.
 * - Resend: RESEND_API_KEY, sent from the site's domain (EMAIL_FROM).
 * Gmail wins if both are set. With neither, nothing is sent.
 * replyTo makes the recipient's "Reply" go to the right person.
 */
export async function sendEmail(to: string, subject: string, html: string, replyTo?: string): Promise<void> {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;
  if (gmailUser && gmailPass) {
    try {
      const transport = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: gmailUser, pass: gmailPass.replace(/\s/g, "") },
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
    }
    return;
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return;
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
  if (!res.ok) console.error("E-mail not sent:", res.status, await res.text());
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
