/** The lesson's video. Without one, staff see where it will go and learners see nothing. */
export default function LessonVideo({ url, title, staff }: { url?: string; title: string; staff: boolean }) {
  if (!url) return staff ? <div className="video empty">No video yet. Only staff see this note; learners go straight to the lesson.</div> : null;
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/)?.[1];
  return yt ? (
    <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  ) : (
    <video className="video" src={url} controls controlsList="nodownload" preload="metadata" aria-label={title} />
  );
}
