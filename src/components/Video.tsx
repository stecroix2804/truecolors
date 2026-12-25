// Shows an uploaded video file, or embeds a YouTube or Vimeo link.
export function youtubeId(url: string) {
  return url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)?.[1] ?? null;
}

export default function Video({ url }: { url: string }) {
  const yt = youtubeId(url);
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  const embed = yt ? `https://www.youtube-nocookie.com/embed/${yt}` : vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null;
  const portrait = /youtube\.com\/shorts\//.test(url);
  return (
    <div className={`post-media${embed ? " embed" : " file"}${portrait ? " portrait" : ""}`}>
      {embed
        ? <iframe src={embed} title="Video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
        : <video src={`${url}#t=0.1`} controls playsInline preload="metadata" />}
    </div>
  );
}
