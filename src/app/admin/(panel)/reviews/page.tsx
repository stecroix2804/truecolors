import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import { toggleReviewPublished } from "../../actions";

export default async function Reviews() {
  const { data } = await db().from("reviews")
    .select("id,rating,comment,consent_publish,published,submitted_at,created_at,clients(id,first_name,last_name)")
    .order("created_at", { ascending: false });
  const all = data ?? [];
  const done = all.filter((r) => r.submitted_at);
  const waiting = all.length - done.length;
  const avg = done.length ? done.reduce((n, r) => n + (r.rating ?? 0), 0) / done.length : 0;

  return (
    <>
      <h1>Reviews</h1>
      <p className="muted">After a session, click “Session done · ask for a review” in Appointments: the client receives an email to rate the session from 1 to 5 and leave a comment.</p>
      <div className="grid three" style={{ margin: "16px 0 32px" }}>
        <div className="card"><div className="muted">Average rating</div><div style={{ fontSize: "2rem" }}>{done.length ? `${avg.toFixed(1)} / 5` : "—"}</div></div>
        <div className="card"><div className="muted">Reviews received</div><div style={{ fontSize: "2rem" }}>{done.length}</div></div>
        <div className="card"><div className="muted">Waiting for a reply</div><div style={{ fontSize: "2rem" }}>{waiting}</div></div>
      </div>
      {done.length === 0 && <p className="muted">No reviews yet.</p>}
      {done.map((r) => {
        const c = r.clients as unknown as { id: string; first_name: string; last_name: string } | null;
        return (
          <div key={r.id} className="card" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <span className="stars-static" style={{ fontSize: "1.3rem" }}>{"★".repeat(r.rating ?? 0)}<span style={{ color: "#d9cfcb" }}>{"★".repeat(5 - (r.rating ?? 0))}</span></span>
                <div>{c ? <Link href={`/admin/clients/${c.id}`}>{c.first_name} {c.last_name}</Link> : "—"} <span className="muted">· {formatDate(r.submitted_at!, "en")}</span></div>
              </div>
              <div>
                {r.consent_publish ? (
                  <form action={toggleReviewPublished}><input type="hidden" name="id" value={r.id} />
                    <button className={`btn small ${r.published ? "" : "ghost"}`}>{r.published ? "Shown on website ✓" : "Show on website"}</button>
                  </form>
                ) : <span className="muted" style={{ fontSize: "0.85rem" }}>Private (client did not agree to publish)</span>}
              </div>
            </div>
            {r.comment && <p style={{ marginTop: 10, whiteSpace: "pre-line" }}>“{r.comment}”</p>}
          </div>
        );
      })}
    </>
  );
}
