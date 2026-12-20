import Link from "next/link";
import { cancelBookingAction, completeBookingAction } from "@/app/admin/actions";
import { euros } from "@/lib/money";
import { formatDateTime } from "@/lib/time";
import type { Booking } from "@/lib/types";

export type BookingRow = Booking & {
  clients: { id: string; first_name: string; last_name: string; email: string; phone: string } | null;
  services: { name_fr: string; name_en: string } | null;
};

export const BOOKING_SELECT = "*, clients(id,first_name,last_name,email,phone), services(name_fr,name_en)";

const statusLabel: Record<string, string> = { pending: "Awaiting payment", confirmed: "Confirmed", cancelled: "Cancelled", completed: "Completed" };

export default function BookingTable({ rows, showActions = true }: { rows: BookingRow[]; showActions?: boolean }) {
  if (!rows.length) return <p className="muted">No appointments.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Date</th><th>Client</th><th>Service</th><th>Paid</th><th>Status</th>{showActions && <th></th>}</tr></thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td>{formatDateTime(b.starts_at, "en")}</td>
              <td>
                {b.clients ? <Link href={`/admin/clients/${b.clients.id}`}>{b.clients.first_name} {b.clients.last_name}</Link> : "—"}
                <div className="muted" style={{ fontSize: "0.85rem" }}>{b.clients?.phone}</div>
                {b.client_message && <div style={{ fontSize: "0.85rem", fontStyle: "italic" }}>“{b.client_message}”</div>}
              </td>
              <td>{b.services?.name_en || b.services?.name_fr}</td>
              <td>{euros(b.total_cents, "en")}{b.discount_code && <div className="muted" style={{ fontSize: "0.8rem" }}>code {b.discount_code}</div>}{b.refunded && <div className="badge no">Refunded</div>}</td>
              <td><span className={`badge ${b.status}`}>{statusLabel[b.status]}</span></td>
              {showActions && (
                <td style={{ whiteSpace: "nowrap" }}>
                  {b.status === "confirmed" && new Date(b.starts_at) < new Date() && (
                    <form action={completeBookingAction} className="inline-form"><input type="hidden" name="id" value={b.id} /><button className="btn ghost small">Session done · ask for a review</button></form>
                  )}
                  {b.status === "confirmed" && (
                    <details style={{ display: "inline-block", marginLeft: 6 }}>
                      <summary className="btn ghost small" style={{ listStyle: "none" }}>Cancel…</summary>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                        <form action={cancelBookingAction} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <input type="hidden" name="id" value={b.id} />
                          <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: "0.85rem", fontWeight: 400, whiteSpace: "normal", maxWidth: 220 }}>
                            <input type="checkbox" name="remove" style={{ width: "auto" }} /> Also remove this time from the website
                          </label>
                          <button className="btn danger small" name="refund" value="1">Cancel and refund</button>
                          <button className="btn ghost small" name="refund" value="0">Cancel without refund</button>
                          <span className="muted" style={{ fontSize: "0.8rem", whiteSpace: "normal", maxWidth: 220 }}>The client receives a cancellation email.</span>
                        </form>
                      </div>
                    </details>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
