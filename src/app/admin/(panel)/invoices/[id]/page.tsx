import Link from "next/link";
import { notFound } from "next/navigation";
import { db, siteUrl } from "@/lib/db";
import { getSettings } from "@/lib/data";
import InvoiceView from "@/components/InvoiceView";
import type { Client, Invoice } from "@/lib/types";
import { markInvoicePaid } from "../../../actions";

export default async function AdminInvoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: invoice } = await db().from("invoices").select("*").eq("id", id).maybeSingle<Invoice>();
  if (!invoice) notFound();
  const [{ data: client }, settings] = await Promise.all([
    db().from("clients").select("*").eq("id", invoice.client_id).single<Client>(),
    getSettings(),
  ]);
  if (!client) notFound();
  const link = `${siteUrl()}/invoice/${invoice.id}?t=${invoice.access_token}`;
  return (
    <>
      <div className="no-print toolbar">
        <Link href="/admin/invoices">← Invoices</Link>
        {!invoice.paid && <form action={markInvoicePaid}><input type="hidden" name="id" value={invoice.id} /><button className="btn small">Mark as paid</button></form>}
      </div>
      <p className="no-print muted" style={{ fontSize: "0.9rem" }}>Link to send to the client: <a href={link}>{link}</a></p>
      <InvoiceView invoice={invoice} client={client} settings={settings} lang={client.language} />
    </>
  );
}
