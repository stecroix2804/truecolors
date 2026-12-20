import { getSettings } from "@/lib/data";
import { saveSettings } from "../../actions";

export default async function SettingsPage() {
  const s = await getSettings();
  const f = (name: keyof typeof s, label: string, help?: string) => (
    <div className="field"><label>{label}</label><input name={name} defaultValue={String(s[name] ?? "")} />{help && <div className="muted" style={{ fontSize: "0.85rem" }}>{help}</div>}</div>
  );
  return (
    <>
      <h1>Réglages</h1>
      <form action={saveSettings} className="card">
        <h3>Entreprise (affiché sur les factures et les mentions légales)</h3>
        <div className="row">{f("business_name", "Nom commercial")}{f("owner_name", "Nom complet")}</div>
        <div className="field"><label>Adresse</label><textarea name="address" defaultValue={s.address} style={{ minHeight: 70 }} /></div>
        <div className="row">{f("email", "E-mail de contact", "Reçoit aussi les avis de nouvelle réservation")}{f("phone", "Téléphone")}</div>
        <div className="row">{f("business_permit", "N° d'autorisation d'établissement")}{f("vat_number", "N° de TVA (LU…)", "Laisser vide si non assujettie")}</div>
        <div className="row">{f("vat_rate", "Taux de TVA (%)", "0 si franchise de TVA, 17 sinon. Les prix affichés sont TTC.")}{f("instagram", "Instagram")}</div>
        <h3 style={{ marginTop: 16 }}>Réservations</h3>
        <div className="row">{f("min_notice_hours", "Délai minimum avant un rendez-vous (heures)")}{f("max_days_ahead", "Réservation possible jusqu'à (jours)")}</div>
        <div className="row">{f("slot_step_minutes", "Intervalle entre les heures proposées (minutes)")}<div /></div>
        <button className="btn">Enregistrer</button>
      </form>
    </>
  );
}
