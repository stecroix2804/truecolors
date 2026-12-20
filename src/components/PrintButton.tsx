"use client";
export default function PrintButton({ label }: { label: string }) {
  return <button className="btn ghost" onClick={() => window.print()}>{label}</button>;
}
