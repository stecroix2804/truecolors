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
    if (file.size > MAX_MB * 1024 * 1024) { setError(`File too large (max ${MAX_MB} MB). For a long video, post it on YouTube and paste the link.`); return; }
    setUploading(target);
    try {
      const { path, token, publicUrl } = await createUploadUrl(file.name);
      const { error } = await createClient(supabaseUrl, supabaseAnonKey).storage.from("media").uploadToSignedUrl(path, token, file, { contentType: file.type });
      if (error) throw error;
      if (target === "cover") setCover(publicUrl); else setVideo(publicUrl);
    } catch (e) {
      setError("Upload failed: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setUploading("");
    }
  }

  return (
    <form action={savePost} className="card">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <div className="row">
        <div className="field"><label>Title (English)</label><input name="title_en" defaultValue={post?.title_en} required /></div>
        <div className="field"><label>Title (French)</label><input name="title_fr" defaultValue={post?.title_fr} placeholder="Translated automatically if empty" /></div>
      </div>
      <div className="row">
        <div className="field"><label>Text (English)</label><textarea name="body_en" defaultValue={post?.body_en} style={{ minHeight: 260 }} /></div>
        <div className="field"><label>Text (French)</label><textarea name="body_fr" defaultValue={post?.body_fr} style={{ minHeight: 260 }} placeholder="Translated automatically if empty" /></div>
      </div>
      <p className="muted" style={{ fontSize: "0.85rem", marginTop: -8 }}>Write in English and leave the French empty: it is translated automatically when you save. You can then correct the French and save again.</p>

      <div className="row">
        <div className="field">
          <label>Main photo</label>
          {cover && <img src={cover} alt="" style={{ maxHeight: 180, borderRadius: 10, marginBottom: 8 }} />}
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "cover")} />
          {uploading === "cover" && <div className="muted">Uploading…</div>}
          {cover && <button type="button" className="btn ghost small" style={{ marginTop: 6 }} onClick={() => setCover("")}>Remove photo</button>}
          <input type="hidden" name="cover_url" value={cover} />
        </div>
        <div className="field">
          <label>Video: file, or YouTube / Vimeo link</label>
          {video && /\.(mp4|mov|webm|m4v)(\?|$)/i.test(video) && <video src={video} controls style={{ maxHeight: 180, borderRadius: 10, marginBottom: 8 }} />}
          <input type="file" accept="video/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "video")} />
          {uploading === "video" && <div className="muted">Uploading… (this can take a minute)</div>}
          <input name="video_url" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://youtube.com/…" style={{ marginTop: 8 }} />
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      {post && <label className="check field"><input type="checkbox" name="retranslate" value="1" /> Re-translate the French text from the English (replaces the French)</label>}
      <div className="field" style={{ maxWidth: 300 }}>
        <label>Status</label>
        <select name="published" defaultValue={post?.published ? "1" : "0"}><option value="0">Draft (hidden)</option><option value="1">Published on the site</option></select>
      </div>
      <button className="btn" disabled={Boolean(uploading)}>Save</button>
    </form>
  );
}
