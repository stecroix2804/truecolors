import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import type { Post } from "@/lib/types";
import PostEditor from "@/components/admin/PostEditor";
import { deletePost } from "../../../actions";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let post: Post | null = null;
  if (id !== "new") {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    const { data } = await db().from("posts").select("*").eq("id", id).maybeSingle<Post>();
    if (!data) notFound();
    post = data;
  }
  return (
    <>
      <Link href="/admin/posts">← Actualités</Link>
      <h1 style={{ marginTop: 12 }}>{post ? "Modifier l'article" : "Nouvel article"}</h1>
      <PostEditor post={post} supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""} supabaseAnonKey={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""} />
      {post && (
        <form action={deletePost} style={{ marginTop: 24 }}>
          <input type="hidden" name="id" value={post.id} />
          <button className="btn danger small">Supprimer l'article</button>
        </form>
      )}
    </>
  );
}
