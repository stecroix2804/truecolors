import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getActiveServices, getPublishedPosts } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import { euros } from "@/lib/money";
import { SEASON_COLORS } from "@/components/Swatches";
import PostCard from "@/components/PostCard";

export const revalidate = 300;

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const [services, posts] = dbConfigured()
    ? await Promise.all([getActiveServices().catch(() => []), getPublishedPosts(3).catch(() => [])])
    : [[], []];

  // A colour wheel of the seasons, drawn with CSS
  const wheel = `conic-gradient(${SEASON_COLORS.map((c, i) => `${c} ${(i * 100) / SEASON_COLORS.length}% ${((i + 1) * 100) / SEASON_COLORS.length}%`).join(", ")})`;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="kicker">{d.hero.kicker}</div>
            <h1>{d.hero.title}</h1>
            <p className="lead">{d.hero.text}</p>
            <div className="actions">
              <Link className="btn" href={`/${lang}/book`}>{d.hero.cta}</Link>
              <Link className="btn ghost" href={`/${lang}/services`}>{d.hero.secondary}</Link>
            </div>
          </div>
          <div className="palette-art" aria-hidden>
            <span style={{ background: wheel }} />
            <span style={{ inset: "22%", borderRadius: "50%", background: "var(--cream)" }} />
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
          <a href="https://instagram.com/truecolorsbykat" target="_blank" rel="noopener">@truecolorsbykat</a>
        </div>
      </section>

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
