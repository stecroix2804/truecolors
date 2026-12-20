import { db } from "@/lib/db";
import { euros } from "@/lib/money";
import { formatDate } from "@/lib/time";
import type { DiscountCode } from "@/lib/types";
import { saveCode, toggleCode } from "../../actions";

export default async function Codes() {
  const { data } = await db().from("discount_codes").select("*").order("created_at", { ascending: false });
  const codes = (data ?? []) as DiscountCode[];
  return (
    <>
      <h1>Discount codes</h1>
      <form action={saveCode} className="card" style={{ marginBottom: 24 }}>
        <h3>New code</h3>
        <div className="row">
          <div className="field"><label>Code (e.g. XMAS20)</label><input name="code" required style={{ textTransform: "uppercase" }} /></div>
          <div className="field"><label>Type</label>
            <select name="kind"><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount (€)</option></select>
          </div>
        </div>
        <div className="row">
          <div className="field"><label>Value (20 = 20% or €20)</label><input name="value" required inputMode="decimal" /></div>
          <div className="field"><label>Valid until (optional)</label><input name="expires_at" type="date" /></div>
        </div>
        <div className="field" style={{ maxWidth: 300 }}><label>Max. number of uses (empty = unlimited, 1 = single use)</label><input name="max_uses" type="number" min="1" /></div>
        <button className="btn">Create code</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Discount</th><th>Expires</th><th>Used</th><th>Active</th><th></th></tr></thead>
          <tbody>
            {codes.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.code}</strong></td>
                <td>{c.kind === "percent" ? `${c.value} %` : euros(c.value, "en")}</td>
                <td>{c.expires_at ? formatDate(c.expires_at, "en") : "—"}</td>
                <td>{c.uses}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                <td><span className={`badge ${c.active ? "yes" : "no"}`}>{c.active ? "Yes" : "No"}</span></td>
                <td>
                  <form action={toggleCode}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="active" value={c.active ? "0" : "1"} />
                    <button className="btn ghost small">{c.active ? "Deactivate" : "Reactivate"}</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
