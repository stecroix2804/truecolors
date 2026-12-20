import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import type { Post } from "@/lib/types";

export default async function Posts() {
  const { data } = await db().from("posts").select("*").order("created_at", { ascending: false });
  const posts = (data ?? []) as Post[];
  return (
    <>
      <div className="toolbar"><h1 style={{ margin: 0 }}>Actualités</h1><Link className="btn" href="/admin/posts/new">+ Nouvel article</Link></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Titre</th><th>Date</th><th>Statut</th></tr></thead>
          <tbody>
            {posts.length === 0 && <tr><td colSpan={3} className="muted">Aucun article pour l'instant.</td></tr>}
            {posts.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/admin/posts/${p.id}`}>{p.title_fr || p.title_en || "(sans titre)"}</Link></td>
                <td>{formatDate(p.published_at || p.created_at, "fr")}</td>
                <td><span className={`badge ${p.published ? "yes" : "pending"}`}>{p.published ? "Publié" : "Brouillon"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
