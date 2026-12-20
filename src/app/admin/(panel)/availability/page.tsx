import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import { addOpeningHours, addTimeOff, deleteOpeningHours, deleteTimeOff } from "../../actions";

const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function Availability() {
  const [{ data: hours }, { data: off }] = await Promise.all([
    db().from("opening_hours").select("*").order("weekday").order("start_time"),
    db().from("time_off").select("*").gte("ends_at", new Date().toISOString()).order("starts_at"),
  ]);
  return (
    <>
      <h1>Availability</h1>
      <h2>Weekly opening hours</h2>
      <p className="muted">Clients can only book within these hours. For a lunch break, add two time ranges on the same day (e.g. 9:00–12:00 and 13:30–18:00).</p>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table><tbody>
          {(hours ?? []).map((h) => (
            <tr key={h.id}>
              <td>{DAYS[h.weekday]}</td><td>{h.start_time.slice(0, 5)} – {h.end_time.slice(0, 5)}</td>
              <td><form action={deleteOpeningHours}><input type="hidden" name="id" value={h.id} /><button className="btn ghost small">Delete</button></form></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <form action={addOpeningHours} className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 40 }}>
        <div><label>Day</label><select name="weekday">{DAYS.slice(1).map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select></div>
        <div><label>From</label><input name="start_time" type="time" required defaultValue="10:00" /></div>
        <div><label>To</label><input name="end_time" type="time" required defaultValue="18:00" /></div>
        <button className="btn">Add</button>
      </form>

      <h2>Holidays and time off</h2>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table><tbody>
          {(off ?? []).length === 0 && <tr><td className="muted">No time off planned.</td></tr>}
          {(off ?? []).map((o) => (
            <tr key={o.id}>
              <td>From {formatDate(o.starts_at, "en")} to {formatDate(new Date(new Date(o.ends_at).getTime() - 1).toISOString(), "en")}</td><td>{o.reason}</td>
              <td><form action={deleteTimeOff}><input type="hidden" name="id" value={o.id} /><button className="btn ghost small">Delete</button></form></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <form action={addTimeOff} className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div><label>From</label><input name="start" type="date" required /></div>
        <div><label>To (included)</label><input name="end" type="date" /></div>
        <div style={{ flex: 1, minWidth: 180 }}><label>Reason (private)</label><input name="reason" placeholder="Holiday" /></div>
        <button className="btn">Block these days</button>
      </form>
    </>
  );
}
