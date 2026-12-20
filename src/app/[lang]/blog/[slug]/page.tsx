import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getPublishedPost } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import { formatDate } from "@/lib/time";
import Video from "@/components/Video";

export const revalidate = 300;

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang) || !dbConfigured()) return {};
  const post = await getPublishedPost(slug).catch(() => null);
  if (!post) return {};
  const text = pick(post, "body", lang).replace(/\s+/g, " ").trim();
  const desc = text.length > 155 ? text.slice(0, 152).replace(/\s\S*$/, "") + "…" : text;
  const meta = pageMeta(lang, `/blog/${post.slug}`, pick(post, "title", lang), desc);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", images: post.cover_url ? [post.cover_url] : [] } };
}

export default async function PostPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang) || !dbConfigured()) notFound();
  const post = await getPublishedPost(slug).catch(() => null);
  if (!post) notFound();
  return (
    <article className="section">
      <div className="narrow">
        <Link href={`/${lang}/blog`}>← {t(lang).blog.back}</Link>
        <p className="muted" style={{ marginTop: 24 }}>{post.published_at && formatDate(post.published_at, lang)}</p>
        <h1>{pick(post, "title", lang)}</h1>
        {post.cover_url && <div className="post-media"><img src={post.cover_url} alt="" /></div>}
        <div className="post-body">{pick(post, "body", lang)}</div>
        {post.video_url && <Video url={post.video_url} />}
      </div>
    </article>
  );
}
