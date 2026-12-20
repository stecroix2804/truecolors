import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import { dailyVisitors, pageName, rankViews, rankVisitors, uniqueVisitors, viewsSince } from "@/lib/stats";

const PERIODS = [7, 30, 90];
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string) => { try { return code ? regionNames.of(code) ?? code : ""; } catch { return code; } };

function Ranked({ title, rows, unit }: { title: string; rows: { label: string; n: number }[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {rows.length === 0 && <p className="muted">No data yet.</p>}
      <table className="ranked"><tbody>
        {rows.map((r) => (
          <tr key={r.label} title={`${r.label}: ${r.n} ${unit}`}>
            <td className="label">{r.label}</td>
            <td className="bar"><span style={{ width: `${(r.n / max) * 100}%` }} /></td>
            <td className="num">{r.n}</td>
          </tr>
        ))}
      </tbody></table>
    </div>
  );
}

export default async function Stats({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: d } = await searchParams;
  const days = PERIODS.includes(Number(d)) ? Number(d) : 30;
  const since = new Date(Date.now() - days * 86400000);
  const [views, { count: bookings }] = await Promise.all([
    viewsSince(since),
    db().from("bookings").select("id", { count: "exact", head: true }).in("status", ["confirmed", "completed"]).gte("created_at", since.toISOString()),
  ]);
  const visitors = uniqueVisitors(views);
  const daily = dailyVisitors(views, days);
  const peak = Math.max(1, ...daily.map((x) => x.n));

  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Statistics</h1>
        <div style={{ display: "flex", gap: 6 }}>
          {PERIODS.map((p) => <Link key={p} href={`/admin/stats?days=${p}`} className={`btn small ${p === days ? "" : "ghost"}`}>{p} days</Link>)}
        </div>
      </div>
      <p className="muted">Visits to the website over the last {days} days. Anonymous: no cookies, no personal data. Your own visits to the admin area are not counted.</p>

      <div className="stats">
        <div className="stat"><div className="muted">Visitors</div><div className="n">{visitors}</div></div>
        <div className="stat"><div className="muted">Pages viewed</div><div className="n">{views.length}</div></div>
        <div className="stat"><div className="muted">Bookings</div><div className="n">{bookings ?? 0}</div></div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginTop: 0 }}>Visitors per day</h3>
        <div className="daychart" role="img" aria-label={`Visitors per day, highest ${peak}`}>
          <div className="peak muted">{peak}</div>
          <div className="cols">
            {daily.map((x) => (
              <div key={x.date} className="col" data-tip={`${formatDate(x.date + "T12:00:00Z", "en")}: ${x.n} visitor${x.n === 1 ? "" : "s"}`}>
                <span style={{ height: `${(x.n / peak) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="axis muted"><span>{formatDate(daily[0].date + "T12:00:00Z", "en")}</span><span>Today</span></div>
        </div>
      </div>

      <div className="grid two">
        <Ranked title="Where visitors come from" unit="visitors" rows={rankVisitors(views, (v) => v.referrer || "Direct")} />
        <Ranked title="Most viewed pages" unit="views" rows={rankViews(views, (v) => pageName(v.path))} />
        <Ranked title="Countries" unit="visitors" rows={rankVisitors(views, (v) => country(v.country))} />
        <Ranked title="Cities" unit="visitors" rows={rankVisitors(views, (v) => v.city)} />
        <Ranked title="Devices" unit="visitors" rows={rankVisitors(views, (v) => v.device)} />
      </div>
      <p className="muted" style={{ marginTop: 24, fontSize: "0.85rem" }}>Age and gender are not measured on the website (this would require a cookie banner). They are available in Instagram’s statistics for your followers.</p>
    </>
  );
}
