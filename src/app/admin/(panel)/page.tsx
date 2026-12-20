import Link from "next/link";
import { db } from "@/lib/db";
import { euros } from "@/lib/money";
import BookingTable, { BOOKING_SELECT, type BookingRow } from "@/components/admin/BookingTable";

export default async function Dashboard() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const [upcoming, monthInvoices, clients] = await Promise.all([
    db().from("bookings").select(BOOKING_SELECT).eq("status", "confirmed").gte("starts_at", now.toISOString()).order("starts_at").limit(10),
    db().from("invoices").select("total_cents").gte("issued_at", monthStart).eq("paid", true),
    db().from("clients").select("id", { count: "exact", head: true }),
  ]);
  const revenue = (monthInvoices.data ?? []).reduce((sum, i) => sum + i.total_cents, 0);
  return (
    <>
      <h1>Hello Katerina</h1>
      <div className="stats">
        <div className="stat"><div className="muted">Upcoming appointments</div><div className="n">{upcoming.data?.length ?? 0}</div></div>
        <div className="stat"><div className="muted">Received this month</div><div className="n">{euros(revenue, "en")}</div></div>
        <div className="stat"><div className="muted">Clients</div><div className="n">{clients.count ?? 0}</div></div>
      </div>
      <div className="toolbar"><h2 style={{ margin: 0 }}>Next appointments</h2><Link href="/admin/bookings">See all →</Link></div>
      <BookingTable rows={(upcoming.data ?? []) as BookingRow[]} />
    </>
  );
}
