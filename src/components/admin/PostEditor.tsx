"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import type { Post } from "@/lib/types";
import { createUploadUrl, savePost } from "@/app/admin/actions";

// Free Supabase plan: 50 MB per file. Longer videos: put them on YouTube and paste the link.
const MAX_MB = 50;

export default function PostEditor({ post, supabaseUrl, supabaseAnonKey }: { post: Post | null; supabaseUrl: string; supabaseAnonKey: string }) {
  const [cover, setCover] = useState(post?.cover_url ?? "");
  const [video, setVideo] = useState(post?.video_url ?? "");
  const [uploading, setUploading] = useState<"" | "cover" | "video">("");
  const [error, setError] = useState("");

  async function upload(file: File, target: "cover" | "video") {
    setError("");
    if (file.size > MAX_MB * 1024 * 1024) { setError(`Fichier trop lourd (max ${MAX_MB} Mo). Pour une longue vidéo, publiez-la sur YouTube et collez le lien.`); return; }
    setUploading(target);
    try {
      const { path, token, publicUrl } = await createUploadUrl(file.name);
      const { error } = await createClient(supabaseUrl, supabaseAnonKey).storage.from("media").uploadToSignedUrl(path, token, file, { contentType: file.type });
      if (error) throw error;
      if (target === "cover") setCover(publicUrl); else setVideo(publicUrl);
    } catch (e) {
      setError("L'envoi a échoué : " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setUploading("");
    }
  }

  return (
    <form action={savePost} className="card">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <div className="row">
        <div className="field"><label>Titre (français)</label><input name="title_fr" defaultValue={post?.title_fr} required /></div>
        <div className="field"><label>Title (English)</label><input name="title_en" defaultValue={post?.title_en} /></div>
      </div>
      <div className="row">
        <div className="field"><label>Texte (français)</label><textarea name="body_fr" defaultValue={post?.body_fr} style={{ minHeight: 260 }} /></div>
        <div className="field"><label>Text (English)</label><textarea name="body_en" defaultValue={post?.body_en} style={{ minHeight: 260 }} /></div>
      </div>
      <p className="muted" style={{ fontSize: "0.85rem", marginTop: -8 }}>Si la version anglaise est vide, le texte français est affiché aux visiteurs anglophones.</p>

      <div className="row">
        <div className="field">
          <label>Photo principale</label>
          {cover && <img src={cover} alt="" style={{ maxHeight: 180, borderRadius: 10, marginBottom: 8 }} />}
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "cover")} />
          {uploading === "cover" && <div className="muted">Envoi en cours…</div>}
          {cover && <button type="button" className="btn ghost small" style={{ marginTop: 6 }} onClick={() => setCover("")}>Retirer la photo</button>}
          <input type="hidden" name="cover_url" value={cover} />
        </div>
        <div className="field">
          <label>Vidéo : fichier, ou lien YouTube / Vimeo</label>
          {video && /\.(mp4|mov|webm|m4v)(\?|$)/i.test(video) && <video src={video} controls style={{ maxHeight: 180, borderRadius: 10, marginBottom: 8 }} />}
          <input type="file" accept="video/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "video")} />
          {uploading === "video" && <div className="muted">Envoi en cours… (cela peut prendre une minute)</div>}
          <input name="video_url" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://youtube.com/…" style={{ marginTop: 8 }} />
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="field" style={{ maxWidth: 300 }}>
        <label>Statut</label>
        <select name="published" defaultValue={post?.published ? "1" : "0"}><option value="0">Brouillon (invisible)</option><option value="1">Publié sur le site</option></select>
      </div>
      <button className="btn" disabled={Boolean(uploading)}>Enregistrer</button>
    </form>
  );
}
