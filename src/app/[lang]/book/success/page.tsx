import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";

export default async function Success({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang).booking;
  return (
    <section className="section"><div className="narrow center">
      <h1>{d.successTitle}</h1>
      <p className="muted" style={{ fontSize: "1.1rem" }}>{d.successText}</p>
      <Link className="btn ghost" href={`/${lang}`}>{t(lang).nav.home}</Link>
    </div></section>
  );
}
