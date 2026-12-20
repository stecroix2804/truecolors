import { getSettings } from "@/lib/data";
import { saveSettings } from "../../actions";
import TestEmailButton from "@/components/admin/TestEmailButton";

export default async function SettingsPage() {
  const s = await getSettings();
  const f = (name: keyof typeof s, label: string, help?: string) => (
    <div className="field"><label>{label}</label><input name={name} defaultValue={String(s[name] ?? "")} />{help && <div className="muted" style={{ fontSize: "0.85rem" }}>{help}</div>}</div>
  );
  return (
    <>
      <h1>Settings</h1>
      <form action={saveSettings} className="card">
        <h3>Business (shown on invoices and the legal notice)</h3>
        <div className="row">{f("business_name", "Business name")}{f("owner_name", "Full name")}</div>
        <div className="field"><label>Address</label><textarea name="address" defaultValue={s.address} style={{ minHeight: 70 }} /></div>
        <div className="row">{f("email", "Contact email", "Also receives new booking notifications")}{f("phone", "Phone")}</div>
        <div className="row">{f("business_permit", "Business permit number (autorisation d'établissement)")}{f("vat_number", "VAT number (LU…)", "Leave empty if not VAT-registered")}</div>
        <div className="row">{f("vat_rate", "VAT rate (%)", "0 if VAT-exempt (small business), otherwise 17. Prices shown include VAT.")}{f("instagram", "Instagram")}</div>
        <h3 style={{ marginTop: 16 }}>Bookings</h3>
        <div className="row">{f("min_notice_hours", "Minimum notice before an appointment (hours)")}{f("max_days_ahead", "Bookings open up to (days ahead)")}</div>
        <div className="row">{f("slot_step_minutes", "Interval between offered times (minutes)")}<div /></div>
        <button className="btn">Save</button>
      </form>
      <div className="card" style={{ marginTop: 24 }}>
        <h3>Emails</h3>
        <p className="muted">Sends a test message to the contact email, to check that booking confirmations go out.</p>
        <TestEmailButton />
      </div>
    </>
  );
}
