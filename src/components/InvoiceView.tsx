import type { Client, Invoice, Lang, Settings } from "@/lib/types";
import { t } from "@/lib/i18n";
import { euros } from "@/lib/money";
import { formatDate } from "@/lib/time";
import PrintButton from "./PrintButton";

export default function InvoiceView({ invoice, client, settings, lang }: { invoice: Invoice; client: Client; settings: Settings; lang: Lang }) {
  const d = t(lang).invoice;
  const vatRate = Number(invoice.vat_rate);
  return (
    <>
      <div className="no-print center" style={{ marginTop: 24 }}><PrintButton label={d.print} /></div>
      <div className="invoice">
        <div className="head">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt={settings.business_name} style={{ width: 200, height: "auto", display: "block", marginBottom: 12 }} />
            <div>{settings.owner_name}</div>
            <div style={{ whiteSpace: "pre-line" }}>{settings.address}</div>
            <div>{settings.email}{settings.phone && ` · ${settings.phone}`}</div>
            {settings.vat_number && <div>TVA / VAT : {settings.vat_number}</div>}
            {settings.business_permit && <div>{lang === "fr" ? "Autorisation d'établissement" : "Business permit"} : {settings.business_permit}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <h2 style={{ marginBottom: 8 }}>{d.title}</h2>
            <div>{d.number} <strong>{invoice.number}</strong></div>
            <div>{d.date} : {formatDate(invoice.issued_at, lang)}</div>
            {invoice.paid && <div className="badge yes" style={{ marginTop: 8 }}>{d.paid}</div>}
          </div>
        </div>
        <div>
          <div className="muted" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{d.to}</div>
          <div><strong>{client.first_name} {client.last_name}</strong></div>
          <div>{client.email}</div>
        </div>
        <table>
          <thead><tr><th>{d.description}</th><th style={{ textAlign: "right" }}>{d.amount}</th></tr></thead>
          <tbody><tr><td>{invoice.description}</td><td style={{ textAlign: "right" }}>{euros(invoice.subtotal_cents, lang)}</td></tr></tbody>
        </table>
        <div className="totals">
          <span>{d.subtotal}</span><span>{euros(invoice.subtotal_cents, lang)}</span>
          {invoice.discount_cents > 0 && <><span>{d.discount}</span><span>−{euros(invoice.discount_cents, lang)}</span></>}
          <strong>{d.total}</strong><strong>{euros(invoice.total_cents, lang)}</strong>
          {vatRate > 0 && <><span className="muted">{d.vat} {vatRate} %</span><span className="muted">{euros(invoice.vat_cents, lang)}</span></>}
        </div>
        {vatRate === 0 && <p className="muted" style={{ marginTop: 32, fontSize: "0.85rem" }}>{d.noVat}</p>}
      </div>
    </>
  );
}
