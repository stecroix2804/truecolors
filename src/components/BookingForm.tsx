"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { euros } from "@/lib/money";
import { addDays, formatTime, luxDateString, TZ } from "@/lib/time";

type ServiceOption = { id: string; name: string; description: string; duration: number; price: number };

function mondayOf(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay() || 7;
  return addDays(date, 1 - wd);
}

export default function BookingForm({ lang, services, initialServiceId }: { lang: Lang; services: ServiceOption[]; initialServiceId: string | null }) {
  const d = t(lang).booking;
  const pol = t(lang).policy;
  const today = luxDateString(new Date());
  const [serviceId, setServiceId] = useState<string | null>(initialServiceId);
  const [weekStart, setWeekStart] = useState(mondayOf(today));
  const [slots, setSlots] = useState<Record<string, string[]> | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", message: "", consent: false });
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState<{ code: string; cents: number } | null>(null);
  const [codeMsg, setCodeMsg] = useState<"" | "ok" | "bad">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const service = services.find((s) => s.id === serviceId) || null;
  // Skips empty weeks automatically when a service is first chosen (up to 13 weeks ahead)
  const autoSkips = useRef(0);

  useEffect(() => {
    if (!serviceId) return;
    let cancelled = false;
    setSlots(null);
    fetch(`/api/slots?service=${serviceId}&from=${weekStart}&days=7`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSlots(data);
        const firstFree = Object.keys(data).find((k) => Array.isArray(data[k]) && data[k].length);
        if (!firstFree && autoSkips.current < 13) {
          autoSkips.current += 1;
          setWeekStart((w) => addDays(w, 7));
          return;
        }
        autoSkips.current = 13;
        setDay((cur) => (cur && data[cur]?.length ? cur : firstFree || null));
      })
      .catch(() => !cancelled && setSlots({}));
    return () => { cancelled = true; };
  }, [serviceId, weekStart]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const total = service ? Math.max(0, service.price - (discount?.cents ?? 0)) : 0;

  async function applyCode() {
    if (!service || !code.trim()) return;
    const res = await fetch("/api/discount", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, serviceId: service.id }) });
    const data = await res.json().catch(() => ({ ok: false }));
    if (data.ok) { setDiscount({ code: data.code, cents: data.discountCents }); setCodeMsg("ok"); }
    else { setDiscount(null); setCodeMsg("bad"); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!service || !start) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, serviceId: service.id, start, code: discount?.code ?? "", lang }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.url) { window.location.href = data.url; return; }
    setBusy(false);
    if (data.error === "taken") {
      setError(d.errorTaken);
      setStart(null);
      setSlots(null);
      fetch(`/api/slots?service=${service.id}&from=${weekStart}&days=7`).then((r) => r.json()).then(setSlots).catch(() => null);
    } else setError(d.errorGeneric);
  }

  const dayLabel = (date: string) => {
    const dt = new Date(date + "T12:00:00Z");
    return {
      wd: new Intl.DateTimeFormat(lang === "fr" ? "fr-LU" : "en-GB", { weekday: "short", timeZone: TZ }).format(dt),
      n: dt.getUTCDate(),
      month: new Intl.DateTimeFormat(lang === "fr" ? "fr-LU" : "en-GB", { month: "short", timeZone: TZ }).format(dt),
    };
  };

  return (
    <div className="steps" style={{ marginTop: 32 }}>
      {/* Step 1: service */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3><span className="step-num">1</span>{d.step1}</h3>
        {services.map((s) => (
          <button key={s.id} type="button" className={`choice ${s.id === serviceId ? "selected" : ""}`}
            onClick={() => { setServiceId(s.id); setStart(null); setDiscount(null); setCodeMsg(""); autoSkips.current = 0; setWeekStart(mondayOf(today)); }}>
            <span><strong>{s.name}</strong><br /><span className="muted" style={{ fontSize: "0.9rem" }}>{s.duration} min</span></span>
            <span style={{ fontFamily: "var(--serif)", fontSize: "1.4rem", color: "var(--plum)" }}>{euros(s.price, lang)}</span>
          </button>
        ))}
      </div>

      {/* Step 2: date and time */}
      {service && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3><span className="step-num">2</span>{d.step2}</h3>
          <div className="week-nav">
            <button type="button" className="btn ghost small" disabled={weekStart <= mondayOf(today)} onClick={() => { setWeekStart(addDays(weekStart, -7)); setStart(null); }}>← {d.prev}</button>
            <button type="button" className="btn ghost small" onClick={() => { setWeekStart(addDays(weekStart, 7)); setStart(null); }}>{d.next} →</button>
          </div>
          <div className="days">
            {days.map((date) => {
              const l = dayLabel(date);
              const has = Boolean(slots?.[date]?.length);
              return (
                <button key={date} type="button" className={`day ${day === date ? "selected" : ""}`} disabled={!has}
                  onClick={() => { setDay(date); setStart(null); }}>
                  {l.wd}<strong>{l.n}</strong>{l.month}
                </button>
              );
            })}
          </div>
          {!slots && <p className="muted">{d.loading}</p>}
          {slots && day && slots[day]?.length ? (
            <div className="times">
              {slots[day].map((iso) => (
                <button key={iso} type="button" className={`time ${start === iso ? "selected" : ""}`} onClick={() => setStart(iso)}>
                  {formatTime(iso, lang)}
                </button>
              ))}
            </div>
          ) : slots ? <p className="muted">{d.noSlots}</p> : null}
        </div>
      )}

      {/* Step 3: details and payment */}
      {service && start && (
        <form className="card" onSubmit={submit}>
          <h3><span className="step-num">3</span>{d.step3}</h3>
          <div className="row">
            <div className="field"><label htmlFor="fn">{d.firstName}</label><input id="fn" required autoComplete="given-name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
            <div className="field"><label htmlFor="ln">{d.lastName}</label><input id="ln" required autoComplete="family-name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="em">{d.email}</label><input id="em" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="field"><label htmlFor="ph">{d.phone}</label><input id="ph" type="tel" required autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="field"><label htmlFor="msg">{d.message}</label><textarea id="msg" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>

          <div className="field">
            <label htmlFor="code">{d.code}</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(""); }} style={{ textTransform: "uppercase" }} />
              <button type="button" className="btn ghost small" onClick={applyCode}>{d.apply}</button>
            </div>
            {codeMsg === "ok" && <div className="success">{d.codeOk} ✓</div>}
            {codeMsg === "bad" && <div className="error">{d.codeBad}</div>}
          </div>

          <div className="summary">
            <span>{service.name}<br /><span className="muted">{new Intl.DateTimeFormat(lang === "fr" ? "fr-LU" : "en-GB", { timeZone: TZ, dateStyle: "full", timeStyle: "short" }).format(new Date(start))}</span></span>
            <span>{euros(service.price, lang)}</span>
            {discount && <><span>{d.discount} ({discount.code})</span><span>−{euros(discount.cents, lang)}</span></>}
            <span className="total">{d.total}</span><span className="total">{euros(total, lang)}</span>
          </div>

          <div className="policy-box">
            <strong>{pol.prepTitle}</strong>
            <p>{pol.prep}</p>
            <strong>{pol.cancelTitle}</strong>
            <p>{pol.cancel}</p>
          </div>
          <label className="check field">
            <input type="checkbox" required />
            <span>{pol.accept}</span>
          </label>
          <label className="check field">
            <input type="checkbox" required checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
            <span>{d.consent} <Link href={`/${lang}/privacy`} target="_blank">{d.privacy}</Link>.</span>
          </label>

          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit" disabled={busy} style={{ width: "100%" }}>
            {busy ? d.paying : total > 0 ? `${d.pay} · ${euros(total, lang)}` : d.confirmFree}
          </button>
          <p className="muted center" style={{ fontSize: "0.85rem", marginTop: 12 }}>{d.secure}</p>
        </form>
      )}
    </div>
  );
}
