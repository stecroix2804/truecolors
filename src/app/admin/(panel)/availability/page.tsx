import { db } from "@/lib/db";
import { formatDate, formatTime, luxDateString } from "@/lib/time";
import { addSlots, deleteSlot } from "../../actions";
import { PENDING_HOLD_MINUTES } from "@/lib/slots";

export default async function Availability() {
  const nowIso = new Date().toISOString();
  const [{ data: slots }, { data: bookings }] = await Promise.all([
    db().from("available_slots").select("id,starts_at").gte("starts_at", nowIso).order("starts_at"),
    // Confirmed bookings, and payments started less than 30 minutes ago (abandoned ones free the time again)
    db().from("bookings").select("starts_at,ends_at,status,clients(first_name,last_name)")
      .gte("ends_at", nowIso)
      .or(`status.in.(confirmed,completed),and(status.eq.pending,created_at.gt.${new Date(Date.now() - PENDING_HOLD_MINUTES * 60000).toISOString()})`),
  ]);

  // Group the offered times by day, and show who booked each one.
  const byDay = new Map<string, { id: string; starts_at: string; bookedBy: string | null; pending: boolean }[]>();
  for (const sl of slots ?? []) {
    const t = new Date(sl.starts_at).getTime();
    const b = (bookings ?? []).find((x) => new Date(x.starts_at).getTime() <= t && t < new Date(x.ends_at).getTime());
    const c = b?.clients as unknown as { first_name: string; last_name: string } | null;
    const pending = b?.status === "pending";
    const name = c ? `${c.first_name} ${c.last_name}` : "A client";
    const bookedBy = b ? (pending ? `${name} is paying now – time held for 30 min` : `Booked by ${name}`) : null;
    const day = luxDateString(new Date(sl.starts_at));
    byDay.set(day, [...(byDay.get(day) ?? []), { ...sl, bookedBy, pending }]);
  }

  return (
    <>
      <h1>Availability</h1>
      <p className="muted">Add the exact days and times when clients can book a session. Only these times are offered on the website. Once a time is booked, it disappears from the website.</p>

      <form action={addSlots} className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 32 }}>
        <div><label>Day</label><input name="date" type="date" required /></div>
        <div><label>Time</label><input name="time" type="time" required defaultValue="10:00" /></div>
        <div><label>Another time (optional)</label><input name="time" type="time" /></div>
        <div><label>Another time (optional)</label><input name="time" type="time" /></div>
        <button className="btn">Add</button>
      </form>

      <h2>Upcoming times</h2>
      <p className="muted" style={{ fontSize: "0.9rem" }}>
        <span className="badge">Free</span> can be booked on the website ·{" "}
        <span className="badge confirmed">Booked by …</span> paid and confirmed ·{" "}
        <span className="badge pending">… is paying now</span> the client is on the payment page; if she does not pay within 30 minutes, the time becomes free again automatically.
      </p>
      {byDay.size === 0 && <p className="muted">No times added yet: clients cannot book for now.</p>}
      {[...byDay.entries()].map(([day, list]) => (
        <div key={day} className="card" style={{ marginBottom: 12 }}>
          <strong>{formatDate(list[0].starts_at, "en")}</strong>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            {list.map((sl) => (
              <div key={sl.id} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--line)", borderRadius: 999, padding: "4px 6px 4px 14px" }}>
                <span>{formatTime(sl.starts_at, "en")}</span>
                {sl.bookedBy
                  ? <span className={`badge ${sl.pending ? "pending" : "confirmed"}`} style={{ whiteSpace: "normal" }}>{sl.bookedBy}</span>
                  : <span className="badge">Free</span>}
                {!sl.bookedBy && (
                  <form action={deleteSlot}><input type="hidden" name="id" value={sl.id} /><button className="btn ghost small" title="Remove this time">✕</button></form>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
