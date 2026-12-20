"use client";
import { useState, useTransition } from "react";
import { sendTestEmail } from "@/app/admin/actions";

export default function TestEmailButton() {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button type="button" className="btn ghost" disabled={pending}
        onClick={() => start(async () => setResult(await sendTestEmail()))}>
        {pending ? "Sending…" : "Send a test email"}
      </button>
      {result && <p className={result.ok ? "" : "error"} style={{ marginTop: 8, wordBreak: "break-word" }}>{result.message}</p>}
    </div>
  );
}
