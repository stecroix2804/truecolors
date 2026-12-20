import { db } from "@/lib/db";
import type { Service } from "@/lib/types";
import { saveService } from "../../actions";

function ServiceForm({ s }: { s?: Service }) {
  return (
    <form action={saveService} className="card" style={{ marginBottom: 20 }}>
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="row">
        <div className="field"><label>Nom (français)</label><input name="name_fr" required defaultValue={s?.name_fr} /></div>
        <div className="field"><label>Name (English)</label><input name="name_en" required defaultValue={s?.name_en} /></div>
      </div>
      <div className="row">
        <div className="field"><label>Description (français)</label><textarea name="description_fr" defaultValue={s?.description_fr} /></div>
        <div className="field"><label>Description (English)</label><textarea name="description_en" defaultValue={s?.description_en} /></div>
      </div>
      <div className="row">
        <div className="field"><label>Durée (minutes)</label><input name="duration_minutes" type="number" min="5" required defaultValue={s?.duration_minutes ?? 60} /></div>
        <div className="field"><label>Prix TTC (€)</label><input name="price" required inputMode="decimal" defaultValue={s ? (s.price_cents / 100).toString() : ""} /></div>
      </div>
      <div className="row">
        <div className="field"><label>Ordre d'affichage</label><input name="sort_order" type="number" defaultValue={s?.sort_order ?? 0} /></div>
        <div className="field"><label>Visible sur le site</label>
          <select name="active" defaultValue={s && !s.active ? "0" : "1"}><option value="1">Oui</option><option value="0">Non (masquée)</option></select>
        </div>
      </div>
      <button className="btn">{s ? "Enregistrer" : "Ajouter la prestation"}</button>
    </form>
  );
}

export default async function Services() {
  const { data } = await db().from("services").select("*").order("sort_order");
  return (
    <>
      <h1>Prestations</h1>
      {((data ?? []) as Service[]).map((s) => <ServiceForm key={s.id} s={s} />)}
      <h2>Nouvelle prestation</h2>
      <ServiceForm />
    </>
  );
}
