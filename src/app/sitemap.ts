import type { MetadataRoute } from "next";
import { dbConfigured, siteUrl } from "@/lib/db";
import { getPublishedPosts } from "@/lib/data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages: [string, number][] = [["", 1], ["/services", 0.9], ["/book", 0.9], ["/blog", 0.6], ["/legal", 0.2], ["/privacy", 0.2]];
  const posts = dbConfigured() ? await getPublishedPosts().catch(() => []) : [];
  const entry = (path: string, priority: number, lastModified?: string) =>
    (["en", "fr"] as const).map((lang) => ({
      url: `${base}/${lang}${path}`,
      priority,
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: { en: `${base}/en${path}`, fr: `${base}/fr${path}` } },
    }));
  return [
    ...pages.flatMap(([p, prio]) => entry(p, prio)),
    ...posts.flatMap((p) => entry(`/blog/${p.slug}`, 0.7, p.published_at ?? undefined)),
  ];
}
