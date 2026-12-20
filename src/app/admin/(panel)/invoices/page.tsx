import Link from "next/link";
import { db } from "@/lib/db";
import { euros } from "@/lib/money";
import { formatDate } from "@/lib/time";

export default async function Invoices({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const { year } = await searchParams;
  const y = Number(year) || new Date().getFullYear();
  const { data } = await db().from("invoices").select("*, clients(first_name,last_name)")
    .gte("issued_at", `${y}-01-01`).lt("issued_at", `${y + 1}-01-01`).order("issued_at", { ascending: false });
  const rows = data ?? [];
  const total = rows.filter((r) => r.paid).reduce((s, r) => s + r.total_cents, 0);
  const vat = rows.filter((r) => r.paid).reduce((s, r) => s + r.vat_cents, 0);
  return (
    <>
      <h1>Invoices</h1>
      <div className="toolbar">
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn ghost small" href={`/admin/invoices?year=${y - 1}`}>← {y - 1}</Link>
          <strong style={{ alignSelf: "center" }}>{y}</strong>
          <Link className="btn ghost small" href={`/admin/invoices?year=${y + 1}`}>{y + 1} →</Link>
        </div>
        <div>Total received {y}: <strong>{euros(total, "en")}</strong>{vat > 0 && <> (incl. VAT {euros(vat, "en")})</>}</div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>No.</th><th>Date</th><th>Client</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id}>
                <td><Link href={`/admin/invoices/${i.id}`}>{i.number}</Link></td>
                <td>{formatDate(i.issued_at, "en")}</td>
                <td>{i.clients?.first_name} {i.clients?.last_name}</td>
                <td>{i.description}</td>
                <td>{euros(i.total_cents, "en")}</td>
                <td><span className={`badge ${i.paid ? "yes" : "no"}`}>{i.paid ? "Paid" : "Unpaid"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginTop: 12, fontSize: "0.9rem" }}>To create an invoice by hand, open the client's page.</p>
    </>
  );
}
