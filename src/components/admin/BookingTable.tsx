import Link from "next/link";
import { cancelBookingAction, completeBookingAction } from "@/app/admin/actions";
import { euros } from "@/lib/money";
import { formatDateTime } from "@/lib/time";
import type { Booking } from "@/lib/types";

export type BookingRow = Booking & {
  clients: { id: string; first_name: string; last_name: string; email: string; phone: string } | null;
  services: { name_fr: string } | null;
};

export const BOOKING_SELECT = "*, clients(id,first_name,last_name,email,phone), services(name_fr)";

const statusLabel: Record<string, string> = { pending: "En attente de paiement", confirmed: "Confirmé", cancelled: "Annulé", completed: "Terminé" };

export default function BookingTable({ rows, showActions = true }: { rows: BookingRow[]; showActions?: boolean }) {
  if (!rows.length) return <p className="muted">Aucun rendez-vous.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Date</th><th>Cliente</th><th>Prestation</th><th>Payé</th><th>Statut</th>{showActions && <th></th>}</tr></thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td>{formatDateTime(b.starts_at, "fr")}</td>
              <td>
                {b.clients ? <Link href={`/admin/clients/${b.clients.id}`}>{b.clients.first_name} {b.clients.last_name}</Link> : "—"}
                <div className="muted" style={{ fontSize: "0.85rem" }}>{b.clients?.phone}</div>
                {b.client_message && <div style={{ fontSize: "0.85rem", fontStyle: "italic" }}>« {b.client_message} »</div>}
              </td>
              <td>{b.services?.name_fr}</td>
              <td>{euros(b.total_cents)}{b.discount_code && <div className="muted" style={{ fontSize: "0.8rem" }}>code {b.discount_code}</div>}{b.refunded && <div className="badge no">Remboursé</div>}</td>
              <td><span className={`badge ${b.status}`}>{statusLabel[b.status]}</span></td>
              {showActions && (
                <td style={{ whiteSpace: "nowrap" }}>
                  {b.status === "confirmed" && new Date(b.starts_at) < new Date() && (
                    <form action={completeBookingAction} className="inline-form"><input type="hidden" name="id" value={b.id} /><button className="btn ghost small">Marquer terminé</button></form>
                  )}
                  {b.status === "confirmed" && (
                    <details style={{ display: "inline-block", marginLeft: 6 }}>
                      <summary className="btn ghost small" style={{ listStyle: "none" }}>Annuler…</summary>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                        <form action={cancelBookingAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="refund" value="1" /><button className="btn danger small">Annuler et rembourser</button></form>
                        <form action={cancelBookingAction}><input type="hidden" name="id" value={b.id} /><button className="btn ghost small">Annuler sans rembourser</button></form>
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
