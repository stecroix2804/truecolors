import type { MetadataRoute } from "next";
import { dbConfigured, siteUrl } from "@/lib/db";
import { getPublishedPosts } from "@/lib/data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = ["", "/services", "/blog", "/book", "/legal", "/privacy"];
  const posts = dbConfigured() ? await getPublishedPosts().catch(() => []) : [];
  return ["fr", "en"].flatMap((lang) => [
    ...pages.map((p) => ({ url: `${base}/${lang}${p}` })),
    ...posts.map((p) => ({ url: `${base}/${lang}/blog/${p.slug}`, lastModified: p.published_at ?? undefined })),
  ]);
}
