import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getActiveServices, getPublishedPosts, getPublishedReviews } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import { euros } from "@/lib/money";
import PostCard from "@/components/PostCard";
import JsonLd from "@/components/JsonLd";
import { getSettings } from "@/lib/data";
import { businessJsonLd, pageMeta, SEO } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { ...pageMeta(lang, "", undefined, SEO[lang].homeDesc), title: { absolute: SEO[lang].homeTitle } };
}

export const revalidate = 300;

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const [services, posts, reviews, settings] = dbConfigured()
    ? await Promise.all([getActiveServices().catch(() => []), getPublishedPosts(3).catch(() => []), getPublishedReviews(6).catch(() => []), getSettings().catch(() => null)])
    : [[], [], [], null];

  return (
    <>
      <JsonLd data={businessJsonLd(settings, services, lang)} />
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1 className="kicker">{d.hero.kicker}</h1>
            <p className="hero-title">{d.hero.title}</p>
            <p className="lead">{d.hero.text}</p>
            <div className="actions">
              <Link className="btn" href={`/${lang}/book`}>{d.hero.cta}</Link>
              <Link className="btn ghost" href={`/${lang}/services`}>{d.hero.secondary}</Link>
            </div>
          </div>
          <div className="palette-art">
            <img src="/logo-square.jpg" alt="True Colors by Kat – Color analysis, reveal your best colors" />
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="narrow center">
          <h2>{d.what.title}</h2>
          <p className="muted" style={{ fontSize: "1.1rem" }}>{d.what.text}</p>
          <ul className="points">{d.what.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </section>

      {services.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="center">{d.services.title}</h2>
            <div className="grid three" style={{ marginTop: 32 }}>
              {services.map((s) => (
                <div className="card service-card" key={s.id}>
                  <h3>{pick(s, "name", lang)}</h3>
                  <div className="meta"><span>{s.duration_minutes} {d.services.minutes}</span><span className="price">{euros(s.price_cents, lang)}</span></div>
                  <p className="muted">{pick(s, "description", lang)}</p>
                  <Link className="btn ghost" href={`/${lang}/book?service=${s.id}`}>{d.services.book}</Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section alt">
        <div className="narrow center">
          <h2>{d.about.title}</h2>
          <p className="muted" style={{ fontSize: "1.1rem" }}>{d.about.text}</p>
          <p><span className="credential">{d.about.credential}</span></p>
          <a href="https://instagram.com/truecolorsbykat" target="_blank" rel="noopener">@truecolorsbykat</a>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="center">{d.review.homeTitle}</h2>
            <div className="grid three" style={{ marginTop: 32 }}>
              {reviews.map((r) => (
                <div className="card" key={r.id}>
                  <div className="stars-static" style={{ fontSize: "1.2rem" }}>{"★".repeat(r.rating)}</div>
                  {r.comment && <p style={{ fontStyle: "italic" }}>“{r.comment}”</p>}
                  <div className="muted">— {r.name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="center">{d.blog.latest}</h2>
            <div className="grid three" style={{ marginTop: 32 }}>
              {posts.map((p) => <PostCard key={p.id} post={p} lang={lang} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
