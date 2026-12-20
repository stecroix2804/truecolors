// Shows an uploaded video file, or embeds a YouTube or Vimeo link.
export default function Video({ url }: { url: string }) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  const embed = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null;
  return (
    <div className="post-media">
      {embed
        ? <iframe src={embed} title="Video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
        : <video src={url} controls playsInline preload="metadata" />}
    </div>
  );
}
