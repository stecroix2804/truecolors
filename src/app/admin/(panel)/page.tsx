import Link from "next/link";
import { db } from "@/lib/db";
import { euros } from "@/lib/money";
import { uniqueVisitors, viewsSince } from "@/lib/stats";
import BookingTable, { BOOKING_SELECT, type BookingRow } from "@/components/admin/BookingTable";

export default async function Dashboard() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const [upcoming, toConfirm, monthInvoices, clients, weekViews] = await Promise.all([
    db().from("bookings").select(BOOKING_SELECT).eq("status", "confirmed").gte("starts_at", now.toISOString()).order("starts_at").limit(10),
    db().from("bookings").select(BOOKING_SELECT).eq("status", "confirmed").lt("starts_at", now.toISOString()).order("starts_at").limit(20),
    db().from("invoices").select("total_cents").gte("issued_at", monthStart).eq("paid", true),
    db().from("clients").select("id", { count: "exact", head: true }),
    viewsSince(new Date(now.getTime() - 7 * 86400000)).catch(() => []),
  ]);
  const revenue = (monthInvoices.data ?? []).reduce((sum, i) => sum + i.total_cents, 0);
  return (
    <>
      <h1>Hello Katerina</h1>
      <div className="stats">
        <div className="stat"><div className="muted">Upcoming appointments</div><div className="n">{upcoming.data?.length ?? 0}</div></div>
        <div className="stat"><div className="muted">Received this month</div><div className="n">{euros(revenue, "en")}</div></div>
        <div className="stat"><div className="muted">Clients</div><div className="n">{clients.count ?? 0}</div></div>
        <Link href="/admin/stats" className="stat" style={{ color: "inherit", textDecoration: "none" }}><div className="muted">Visitors, 7 days →</div><div className="n">{uniqueVisitors(weekViews)}</div></Link>
      </div>
      {(toConfirm.data?.length ?? 0) > 0 && (
        <>
          <h2>Sessions to confirm</h2>
          <p className="muted">Once the client has left, click “Session done · ask for a review”: she receives an email to rate her session.</p>
          <BookingTable rows={(toConfirm.data ?? []) as BookingRow[]} />
          <div style={{ height: 32 }} />
        </>
      )}
      <div className="toolbar"><h2 style={{ margin: 0 }}>Next appointments</h2><Link href="/admin/bookings">See all →</Link></div>
      <BookingTable rows={(upcoming.data ?? []) as BookingRow[]} />
    </>
  );
}
