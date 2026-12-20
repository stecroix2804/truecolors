import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

const links = [
  ["/admin", "Tableau de bord"],
  ["/admin/bookings", "Rendez-vous"],
  ["/admin/clients", "Clientes"],
  ["/admin/invoices", "Factures"],
  ["/admin/codes", "Codes promo"],
  ["/admin/posts", "Actualités"],
  ["/admin/services", "Prestations"],
  ["/admin/availability", "Disponibilités"],
  ["/admin/settings", "Réglages"],
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="brand-mini">True Colors</div>
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <a href="/fr" target="_blank">Voir le site ↗</a>
        <form action={logout}><button className="btn ghost small" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)", marginTop: 12 }}>Déconnexion</button></form>
      </aside>
      <div className="admin-main">
        {!dbConfigured() && <div className="notice">La base de données n'est pas encore reliée (voir le guide de mise en ligne).</div>}
        {children}
      </div>
    </div>
  );
}
