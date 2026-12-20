import Link from "next/link";
import type { Lang, Post } from "@/lib/types";
import { pick, t } from "@/lib/i18n";
import { formatDate } from "@/lib/time";

export default function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  return (
    <Link href={`/${lang}/blog/${post.slug}`} className="card link post-card">
      {post.cover_url
        ? <img className="cover" src={post.cover_url} alt="" loading="lazy" />
        : <div className="cover" />}
      <div className="body">
        <div className="muted" style={{ fontSize: "0.85rem" }}>{post.published_at && formatDate(post.published_at, lang)}</div>
        <h3>{pick(post, "title", lang)}</h3>
        <span>{t(lang).blog.read} →</span>
      </div>
    </Link>
  );
}
