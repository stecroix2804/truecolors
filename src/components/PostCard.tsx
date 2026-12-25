import Link from "next/link";
import type { Lang, Post } from "@/lib/types";
import { pick, t } from "@/lib/i18n";
import { formatDate } from "@/lib/time";
import { youtubeId } from "./Video";

export default function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  const video = post.video_url;
  const yt = video ? youtubeId(video) : null;
  const isFile = !!video && /\.(mp4|mov|webm|m4v)(\?|$)/i.test(video);
  return (
    <Link href={`/${lang}/blog/${post.slug}`} className="card link post-card">
      <div className="cover-wrap">
        {post.cover_url
          ? <img className="cover" src={post.cover_url} alt="" loading="lazy" />
          : yt
            ? <img className="cover" src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" />
            : isFile
              // First frame of the video as a preview (#t=0.1 makes iPhones show it).
              ? <video className="cover" src={`${video}#t=0.1`} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
              : <div className="cover" />}
        {video && <span className="play" aria-hidden="true" />}
      </div>
      <div className="body">
        <div className="muted" style={{ fontSize: "0.85rem" }}>{post.published_at && formatDate(post.published_at, lang)}</div>
        <h3>{pick(post, "title", lang)}</h3>
        <span>{t(lang).blog.read} →</span>
      </div>
    </Link>
  );
}
