import { Play } from "lucide-react";
import { formatDuration } from "@/lib/piped";

/** One shelf of kids videos: thumbnail cards that open the player. */
const PipedVideoRow = ({ title, videos = [], onPlay }) => {
  if (!videos.length) return null;

  return (
    <section className="mb-6 md:mb-8">
      <h2 className="mb-3 text-[17px] font-bold tracking-tight text-foreground md:text-[21px]">{title}</h2>
      <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto scrollbar-hide pb-1 md:gap-3">
        {videos.map((video) => (
          <button
            key={video.id}
            onClick={() => onPlay(video)}
            className="group w-[200px] shrink-0 snap-start text-left outline-none md:w-[250px]"
          >
            <span className="relative block aspect-video overflow-hidden rounded-xl bg-card ring-1 ring-white/10 transition group-hover:ring-primary group-focus-visible:ring-2 group-focus-visible:ring-primary">
              <img src={video.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Play className="h-5 w-5" />
                </span>
              </span>
              {video.duration > 0 && (
                <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {formatDuration(video.duration)}
                </span>
              )}
            </span>
            <span className="mt-1.5 line-clamp-2 block text-[12.5px] font-semibold leading-snug text-foreground">
              {video.title}
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{video.uploader}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default PipedVideoRow;