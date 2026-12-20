import "server-only";

/** Sends an e-mail through Resend if RESEND_API_KEY is set; otherwise does nothing. */
export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "True Colors by Kat <contact@truecolorsbykat.lu>",
      to: [to],
      subject,
      html,
    }),
  });
  if (!res.ok) console.error("E-mail not sent:", res.status, await res.text());
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
