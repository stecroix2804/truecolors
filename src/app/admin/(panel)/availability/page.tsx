import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import { addOpeningHours, addTimeOff, deleteOpeningHours, deleteTimeOff } from "../../actions";

const DAYS = ["", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export default async function Availability() {
  const [{ data: hours }, { data: off }] = await Promise.all([
    db().from("opening_hours").select("*").order("weekday").order("start_time"),
    db().from("time_off").select("*").gte("ends_at", new Date().toISOString()).order("starts_at"),
  ]);
  return (
    <>
      <h1>Disponibilités</h1>
      <h2>Horaires de la semaine</h2>
      <p className="muted">Les clientes peuvent réserver uniquement pendant ces plages. Pour une pause déjeuner, créez deux plages le même jour (ex. 9:00–12:00 et 13:30–18:00).</p>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table><tbody>
          {(hours ?? []).map((h) => (
            <tr key={h.id}>
              <td>{DAYS[h.weekday]}</td><td>{h.start_time.slice(0, 5)} – {h.end_time.slice(0, 5)}</td>
              <td><form action={deleteOpeningHours}><input type="hidden" name="id" value={h.id} /><button className="btn ghost small">Supprimer</button></form></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <form action={addOpeningHours} className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 40 }}>
        <div><label>Jour</label><select name="weekday">{DAYS.slice(1).map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select></div>
        <div><label>De</label><input name="start_time" type="time" required defaultValue="10:00" /></div>
        <div><label>À</label><input name="end_time" type="time" required defaultValue="18:00" /></div>
        <button className="btn">Ajouter</button>
      </form>

      <h2>Congés et absences</h2>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table><tbody>
          {(off ?? []).length === 0 && <tr><td className="muted">Aucune absence prévue.</td></tr>}
          {(off ?? []).map((o) => (
            <tr key={o.id}>
              <td>Du {formatDate(o.starts_at, "fr")} au {formatDate(new Date(new Date(o.ends_at).getTime() - 1).toISOString(), "fr")}</td><td>{o.reason}</td>
              <td><form action={deleteTimeOff}><input type="hidden" name="id" value={o.id} /><button className="btn ghost small">Supprimer</button></form></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <form action={addTimeOff} className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div><label>Du</label><input name="start" type="date" required /></div>
        <div><label>Au (inclus)</label><input name="end" type="date" /></div>
        <div style={{ flex: 1, minWidth: 180 }}><label>Motif (privé)</label><input name="reason" placeholder="Vacances" /></div>
        <button className="btn">Bloquer ces jours</button>
      </form>
    </>
  );
}
