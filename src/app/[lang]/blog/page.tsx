import { pageMeta, SEO } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { getPublishedPosts } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import PostCard from "@/components/PostCard";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return pageMeta(lang, "/blog", SEO[lang].blogTitle, SEO[lang].blogDesc);
}

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const posts = dbConfigured() ? await getPublishedPosts().catch(() => []) : [];
  return (
    <section className="section">
      <div className="container">
        <h1 className="center">{d.blog.title}</h1>
        {posts.length === 0 && <p className="center muted">{d.blog.empty}</p>}
        <div className="grid three" style={{ marginTop: 40 }}>
          {posts.map((p) => <PostCard key={p.id} post={p} lang={lang} />)}
        </div>
      </div>
    </section>
  );
}
