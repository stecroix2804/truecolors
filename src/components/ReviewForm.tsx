"use client";
import { useActionState, useState } from "react";
import { submitReview } from "@/app/[lang]/review/actions";

type Labels = { rating: string; comment: string; publishOk: string; send: string; thanks: string; already: string };

export default function ReviewForm({ token, d }: { token: string; d: Labels }) {
  const [state, action, pending] = useActionState(submitReview, {});
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  if (state.ok) return <p className="center" style={{ fontSize: "1.2rem" }}>{d.thanks}</p>;
  if (state.error === "already") return <p className="center">{d.already}</p>;
  return (
    <form action={action} className="card">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="rating" value={rating || ""} />
      <label>{d.rating}</label>
      <div className="stars" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} aria-label={`${n}/5`} className={(hover || rating) >= n ? "on" : ""}
            onMouseEnter={() => setHover(n)} onClick={() => setRating(n)}>★</button>
        ))}
      </div>
      <div className="field" style={{ marginTop: 16 }}>
        <label>{d.comment}</label>
        <textarea name="comment" maxLength={2000} style={{ minHeight: 120 }} />
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontWeight: 400 }}>
        <input type="checkbox" name="consent" style={{ width: "auto", marginTop: 4 }} /> {d.publishOk}
      </label>
      <button className="btn" style={{ marginTop: 16 }} disabled={!rating || pending}>{d.send}</button>
    </form>
  );
}
