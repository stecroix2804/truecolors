import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getActiveServices } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import { euros } from "@/lib/money";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: lang === "fr" ? "Prestations" : "Services" };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const services = dbConfigured() ? await getActiveServices().catch(() => []) : [];
  return (
    <section className="section">
      <div className="container">
        <h1 className="center">{d.services.title}</h1>
        <div className="grid two" style={{ marginTop: 40 }}>
          {services.map((s) => (
            <div className="card service-card" key={s.id}>
              <h3>{pick(s, "name", lang)}</h3>
              <div className="meta"><span>{s.duration_minutes} {d.services.minutes}</span><span className="price">{euros(s.price_cents, lang)}</span></div>
              <p className="muted">{pick(s, "description", lang)}</p>
              <Link className="btn" href={`/${lang}/book?service=${s.id}`}>{d.services.book}</Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
