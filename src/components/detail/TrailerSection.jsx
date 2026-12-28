import { Play } from "lucide-react";

/** Trailers, teasers and clips for a movie or series — tap one to play it. */
export default function TrailerSection({ videos = [], onPlay }) {
  const list = (videos || []).filter((video) => video.site === "YouTube" && video.key).slice(0, 10);
  if (!list.length) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-semibold text-foreground md:text-base">Trailers & clips</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {list.map((video) => (
          <button
            key={video.id}
            onClick={() => onPlay(video.key)}
            className="w-[210px] shrink-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="relative block aspect-video overflow-hidden rounded-lg bg-card ring-1 ring-border">
              <img
                src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                alt={video.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 grid place-items-center bg-black/35">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-black">
                  <Play className="h-4 w-4 fill-current" />
                </span>
              </span>
            </span>
            <span className="mt-1.5 block truncate text-[12px] font-semibold text-foreground">{video.name}</span>
            <span className="block text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">{video.type}</span>
          </button>
        ))}
      </div>
    </section>
  );
}