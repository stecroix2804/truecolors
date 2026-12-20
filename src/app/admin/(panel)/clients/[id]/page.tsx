import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { euros } from "@/lib/money";
import { formatDate } from "@/lib/time";
import type { Client, Invoice } from "@/lib/types";
import { createManualInvoice, deleteClient, saveClient } from "../../../actions";
import BookingTable, { BOOKING_SELECT, type BookingRow } from "@/components/admin/BookingTable";

const SEASONS = ["", "Light Spring", "True Spring", "Bright Spring", "Light Summer", "True Summer", "Soft Summer", "Soft Autumn", "True Autumn", "Dark Autumn", "Dark Winter", "True Winter", "Bright Winter"];

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  let client: Client | null = null;
  let bookings: BookingRow[] = [];
  let invoices: Invoice[] = [];
  if (!isNew) {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    const [c, b, i] = await Promise.all([
      db().from("clients").select("*").eq("id", id).maybeSingle<Client>(),
      db().from("bookings").select(BOOKING_SELECT).eq("client_id", id).order("starts_at", { ascending: false }),
      db().from("invoices").select("*").eq("client_id", id).order("issued_at", { ascending: false }),
    ]);
    if (!c.data) notFound();
    client = c.data;
    bookings = (b.data ?? []) as BookingRow[];
    invoices = (i.data ?? []) as Invoice[];
  }
  return (
    <>
      <Link href="/admin/clients">← Clientes</Link>
      <h1 style={{ marginTop: 12 }}>{client ? `${client.first_name} ${client.last_name}` : "Nouvelle cliente"}</h1>

      <form action={saveClient} className="card" style={{ marginBottom: 24 }}>
        <input type="hidden" name="id" value={client?.id ?? ""} />
        <div className="row">
          <div className="field"><label>Prénom</label><input name="first_name" required defaultValue={client?.first_name} /></div>
          <div className="field"><label>Nom</label><input name="last_name" defaultValue={client?.last_name} /></div>
        </div>
        <div className="row">
          <div className="field"><label>E-mail</label><input name="email" type="email" required defaultValue={client?.email} /></div>
          <div className="field"><label>Téléphone</label><input name="phone" defaultValue={client?.phone} /></div>
        </div>
        <div className="row">
          <div className="field"><label>Saison (résultat de l'analyse)</label>
            <input name="season" list="seasons" defaultValue={client?.season ?? ""} placeholder="Ex. Soft Autumn, ou le nom de sa palette" />
            <datalist id="seasons">{SEASONS.filter(Boolean).map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div className="field"><label>Langue</label>
            <select name="language" defaultValue={client?.language ?? "fr"}><option value="fr">Français</option><option value="en">English</option></select>
          </div>
        </div>
        <div className="field"><label>Notes privées</label><textarea name="notes" defaultValue={client?.notes} /></div>
        <button className="btn">Enregistrer</button>
      </form>

      {client && (
        <>
          <h2>Rendez-vous</h2>
          <BookingTable rows={bookings} />

          <h2 style={{ marginTop: 32 }}>Factures</h2>
          {invoices.length ? (
            <div className="table-wrap" style={{ marginBottom: 16 }}>
              <table>
                <tbody>
                  {invoices.map((i) => (
                    <tr key={i.id}><td><Link href={`/admin/invoices/${i.id}`}>{i.number}</Link></td><td>{formatDate(i.issued_at, "fr")}</td><td>{i.description}</td><td>{euros(i.total_cents)}</td><td><span className={`badge ${i.paid ? "yes" : "no"}`}>{i.paid ? "Payée" : "À payer"}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="muted">Aucune facture.</p>}

          <details className="card" style={{ marginBottom: 24 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>+ Créer une facture manuelle (séance payée sur place, cadeau…)</summary>
            <form action={createManualInvoice} style={{ marginTop: 16 }}>
              <input type="hidden" name="client_id" value={client.id} />
              <div className="field"><label>Description</label><input name="description" required defaultValue="Analyse couleur en personne (2 h)" /></div>
              <div className="row">
                <div className="field"><label>Prix TTC (€)</label><input name="amount" required inputMode="decimal" placeholder="125" /></div>
                <div className="field"><label>Réduction (€, facultatif)</label><input name="discount" inputMode="decimal" placeholder="0" /></div>
              </div>
              <label className="check field"><input type="checkbox" name="paid" value="1" defaultChecked /> Déjà payée</label>
              <button className="btn">Créer la facture</button>
            </form>
          </details>

          <form action={deleteClient}>
            <input type="hidden" name="id" value={client.id} />
            <button className="btn danger small">Supprimer les données de cette cliente (RGPD)</button>
            <p className="muted" style={{ fontSize: "0.85rem", marginTop: 6 }}>Si elle a des factures, seuls son nom et son e-mail sont gardés, car la loi impose de garder les factures 10 ans.</p>
          </form>
        </>
      )}
    </>
  );
}
