import Link from "next/link";
import { db } from "@/lib/db";
import BookingTable, { BOOKING_SELECT, type BookingRow } from "@/components/admin/BookingTable";

const tabs = { upcoming: "Upcoming", past: "Past", cancelled: "Cancelled" } as const;

export default async function Bookings({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "upcoming" } = await searchParams;
  const now = new Date().toISOString();
  let q = db().from("bookings").select(BOOKING_SELECT);
  if (tab === "past") q = q.in("status", ["confirmed", "completed"]).lt("starts_at", now).order("starts_at", { ascending: false });
  else if (tab === "cancelled") q = q.eq("status", "cancelled").order("starts_at", { ascending: false });
  else q = q.eq("status", "confirmed").gte("starts_at", now).order("starts_at");
  const { data } = await q.limit(200);
  return (
    <>
      <h1>Appointments</h1>
      <div className="toolbar">
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(tabs).map(([k, label]) => (
            <Link key={k} href={`/admin/bookings?tab=${k}`} className={`btn small ${tab === k ? "" : "ghost"}`}>{label}</Link>
          ))}
        </div>
      </div>
      <BookingTable rows={(data ?? []) as BookingRow[]} />
    </>
  );
}
