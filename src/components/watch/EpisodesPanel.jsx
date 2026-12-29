import { useEffect, useRef } from "react";
import { Check, Play, X } from "lucide-react";
import { img } from "@/lib/tmdb";

/**
 * Episode panel down the right edge: the season buttons sit on top of the card,
 * then the episode list. Watched episodes carry a tick so you can see where you are.
 */
export default function EpisodesPanel({ seasons, season, episodes, episode, watched = [], onSeason, onEpisode, onClose }) {
  const activeSeason = useRef(null);

  useEffect(() => {
    const target = activeSeason.current || document.querySelector("[data-watch-episode]");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);

  return (
    <aside
      data-tv-open="true"
      data-watch-overlay="true"
      className="absolute inset-y-2 right-2 z-30 flex w-[340px] max-w-[88vw] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d0a0c]/92 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
        <p className="text-[15px] font-black uppercase tracking-[0.14em] text-white/70">Episodes</p>
        <button
          onClick={onClose}
          aria-label="Close episodes"
          className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-white/10 bg-white/[0.04] px-2.5 py-2.5 scrollbar-hide">
        {seasons.map((item) => (
          <button
            key={item.season_number}
            ref={item.season_number === season ? activeSeason : undefined}
            onClick={() => onSeason(item.season_number)}
            className={`shrink-0 rounded-full px-4 py-2.5 text-[15px] font-bold outline-none transition focus-visible:ring-2 focus-visible:ring-primary ${
              item.season_number === season
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            Season {item.season_number}
          </button>
        ))}
      </div>

      <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
        {episodes.map((item) => {
          const still = img(item.still_path, "w300");
          const active = item.episode_number === episode;
          const seen = watched.includes(item.episode_number);
          return (
            <button
              key={item.episode_number}
              data-watch-episode="true"
              onClick={() => onEpisode(item.episode_number)}
              className={`flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none transition ${
                active ? "bg-white/15" : "hover:bg-white/10"
              }`}
            >
              <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded bg-white/5">
                {still ? (
                  <img src={still} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[11px] font-black text-white/50">
                    E{item.episode_number}
                  </span>
                )}
                <span className="absolute inset-0 grid place-items-center bg-black/35">
                  <Play className="h-4 w-4 fill-white text-white" />
                </span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-semibold text-white">
                  {item.episode_number}. {item.name || `Episode ${item.episode_number}`}
                </span>
                <span className="block truncate text-[12px] text-white/50">
                  {item.runtime ? `${item.runtime} min` : item.air_date || "Episode"}
                </span>
              </span>

              {seen && (
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-black" title="Watched">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}