import { db } from "@/lib/db";
import type { Service } from "@/lib/types";
import { saveService } from "../../actions";

function ServiceForm({ s }: { s?: Service }) {
  return (
    <form action={saveService} className="card" style={{ marginBottom: 20 }}>
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="row">
        <div className="field"><label>Name (English)</label><input name="name_en" required defaultValue={s?.name_en} /></div>
        <div className="field"><label>Name (French)</label><input name="name_fr" defaultValue={s?.name_fr} placeholder="Translated automatically if empty" /></div>
      </div>
      <div className="row">
        <div className="field"><label>Description (English)</label><textarea name="description_en" defaultValue={s?.description_en} /></div>
        <div className="field"><label>Description (French)</label><textarea name="description_fr" defaultValue={s?.description_fr} placeholder="Translated automatically if empty" /></div>
      </div>
      <div className="row">
        <div className="field"><label>Duration (minutes)</label><input name="duration_minutes" type="number" min="5" required defaultValue={s?.duration_minutes ?? 60} /></div>
        <div className="field"><label>Price incl. VAT (€)</label><input name="price" required inputMode="decimal" defaultValue={s ? (s.price_cents / 100).toString() : ""} /></div>
      </div>
      <div className="row">
        <div className="field"><label>Display order</label><input name="sort_order" type="number" defaultValue={s?.sort_order ?? 0} /></div>
        <div className="field"><label>Shown on the site</label>
          <select name="active" defaultValue={s && !s.active ? "0" : "1"}><option value="1">Yes</option><option value="0">No (hidden)</option></select>
        </div>
      </div>
      {s && <label className="check field"><input type="checkbox" name="retranslate" value="1" /> Re-translate the French text from the English (replaces the French)</label>}
      <button className="btn">{s ? "Save" : "Add service"}</button>
    </form>
  );
}

export default async function Services() {
  const { data } = await db().from("services").select("*").order("sort_order");
  return (
    <>
      <h1>Services</h1>
      {((data ?? []) as Service[]).map((s) => <ServiceForm key={s.id} s={s} />)}
      <h2>New service</h2>
      <ServiceForm />
    </>
  );
}
