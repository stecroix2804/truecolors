import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import type { Client } from "@/lib/types";

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  let query = db().from("clients").select("*").order("created_at", { ascending: false }).limit(300);
  const term = q.trim().replace(/[%,()]/g, "");
  if (term) query = query.or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
  const { data } = await query;
  const clients = (data ?? []) as Client[];
  return (
    <>
      <h1>Clientes</h1>
      <div className="toolbar">
        <form style={{ display: "flex", gap: 8, flex: 1, maxWidth: 420 }}>
          <input name="q" defaultValue={q} placeholder="Rechercher un nom, un e-mail…" />
          <button className="btn small">Chercher</button>
        </form>
        <Link className="btn small" href="/admin/clients/new">+ Nouvelle cliente</Link>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>Contact</th><th>Saison</th><th>Depuis</th></tr></thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/admin/clients/${c.id}`}>{c.first_name} {c.last_name}</Link></td>
                <td>{c.email}<div className="muted">{c.phone}</div></td>
                <td>{c.season || <span className="muted">—</span>}</td>
                <td>{formatDate(c.created_at, "fr")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
