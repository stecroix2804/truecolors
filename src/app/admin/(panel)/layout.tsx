import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/bookings", "Appointments"],
  ["/admin/clients", "Clients"],
  ["/admin/invoices", "Invoices"],
  ["/admin/reviews", "Reviews"],
  ["/admin/stats", "Statistics"],
  ["/admin/codes", "Discount codes"],
  ["/admin/posts", "News"],
  ["/admin/services", "Services"],
  ["/admin/availability", "Availability"],
  ["/admin/settings", "Settings"],
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="brand-mini">True Colors</div>
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <a href="/en" target="_blank">View site ↗</a>
        <form action={logout}><button className="btn ghost small" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)", marginTop: 12 }}>Sign out</button></form>
      </aside>
      <div className="admin-main">
        {!dbConfigured() && <div className="notice">The database is not connected yet (see the setup guide).</div>}
        {children}
      </div>
    </div>
  );
}
