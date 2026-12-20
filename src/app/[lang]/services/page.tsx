import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { faqJsonLd, pageMeta, SEO } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getActiveServices } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import { euros } from "@/lib/money";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return pageMeta(lang, "/services", SEO[lang].servicesTitle, SEO[lang].servicesDesc);
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const services = dbConfigured() ? await getActiveServices().catch(() => []) : [];
  return (
    <section className="section">
      <div className="container">
        <h1 className="center">{lang === "fr" ? "Analyse couleur au Luxembourg" : "Colour analysis in Luxembourg"}</h1>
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

        <div className="narrow" style={{ marginTop: 72 }}>
          <h2 className="center">{d.faq.title}</h2>
          {d.faq.items.map((f) => (
            <details key={f.q} className="faq">
              <summary>{f.q}</summary>
              <p className="muted">{f.a}</p>
            </details>
          ))}
        </div>
        <JsonLd data={faqJsonLd(d.faq.items)} />
      </div>
    </section>
  );
}
