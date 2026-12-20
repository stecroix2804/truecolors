import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import InvoiceView from "@/components/InvoiceView";
import type { Client, Invoice } from "@/lib/types";

export const dynamic = "force-dynamic";

// Client-facing invoice, opened from the link in the confirmation e-mail.
export default async function PublicInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; lang?: string }> }) {
  const { id } = await params;
  const { t: token, lang } = await searchParams;
  const uuid = /^[0-9a-f-]{36}$/;
  if (!uuid.test(id) || !token || !uuid.test(token)) notFound();
  const { data: invoice } = await db().from("invoices").select("*").eq("id", id).eq("access_token", token).maybeSingle<Invoice>();
  if (!invoice) notFound();
  const [{ data: client }, settings] = await Promise.all([
    db().from("clients").select("*").eq("id", invoice.client_id).single<Client>(),
    getSettings(),
  ]);
  if (!client) notFound();
  return <InvoiceView invoice={invoice} client={client} settings={settings} lang={lang === "en" ? "en" : client.language} />;
}
