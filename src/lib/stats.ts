import "server-only";
import { db } from "./db";
import { addDays, luxDateString } from "./time";

export type View = { created_at: string; path: string; referrer: string; country: string; city: string; device: string; visitor: string };

/** All page views since a date (paged, since the database returns at most 1000 rows at a time). */
export async function viewsSince(since: Date, max = 50000): Promise<View[]> {
  const out: View[] = [];
  for (let from = 0; from < max; from += 1000) {
    const { data, error } = await db().from("page_views")
      .select("created_at,path,referrer,country,city,device,visitor")
      .gte("created_at", since.toISOString()).order("created_at").range(from, from + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

/** Counts distinct visitors (a visitor = one person on one day) per key, largest first. */
export function rankVisitors(views: View[], key: (v: View) => string, limit = 8) {
  const sets = new Map<string, Set<string>>();
  for (const v of views) {
    const k = key(v);
    if (!k) continue;
    if (!sets.has(k)) sets.set(k, new Set());
    sets.get(k)!.add(`${v.created_at.slice(0, 10)}|${v.visitor}`);
  }
  return [...sets.entries()].map(([label, s]) => ({ label, n: s.size })).sort((a, b) => b.n - a.n).slice(0, limit);
}

export function rankViews(views: View[], key: (v: View) => string, limit = 8) {
  const counts = new Map<string, number>();
  for (const v of views) {
    const k = key(v);
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n).slice(0, limit);
}

export function uniqueVisitors(views: View[]) {
  return new Set(views.map((v) => `${v.created_at.slice(0, 10)}|${v.visitor}`)).size;
}

/** Visitors per Luxembourg day, oldest first, including days with none. */
export function dailyVisitors(views: View[], days: number) {
  const today = luxDateString(new Date());
  const keys = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1));
  const sets = new Map(keys.map((k) => [k, new Set<string>()]));
  for (const v of views) sets.get(luxDateString(new Date(v.created_at)))?.add(v.visitor);
  return keys.map((date) => ({ date, n: sets.get(date)!.size }));
}

const PAGE_NAMES: Record<string, string> = { "": "Home", services: "Services", blog: "News", book: "Booking", "book/success": "Booking paid", "book/cancel": "Payment cancelled", legal: "Legal notice", privacy: "Privacy", review: "Review form" };

/** "/fr/blog/my-post" → "News: my-post (FR)" */
export function pageName(path: string) {
  const m = path.match(/^\/(en|fr)(?:\/(.*))?$/);
  if (!m) return path;
  const rest = (m[2] ?? "").replace(/\/$/, "");
  const lang = m[1].toUpperCase();
  if (PAGE_NAMES[rest] !== undefined) return `${PAGE_NAMES[rest]} (${lang})`;
  if (rest.startsWith("blog/")) return `News: ${rest.slice(5)} (${lang})`;
  if (rest.startsWith("review/")) return `Review form (${lang})`;
  return path;
}
