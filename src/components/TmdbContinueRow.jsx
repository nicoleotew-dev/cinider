import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { img } from "@/lib/tmdb";
import { getHistory, recordHistory } from "@/lib/history";
import { PROFILES_EVENT } from "@/lib/profiles";
import { useT } from "@/lib/i18n";

export const recordContinue = (item) => recordHistory(item);

const TmdbContinueRow = () => {
  const [items, setItems] = useState([]);
  const t = useT();

  useEffect(() => {
    const sync = () => setItems(getHistory());
    sync();
    window.addEventListener("history-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener(PROFILES_EVENT, sync);
    return () => {
      window.removeEventListener("history-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROFILES_EVENT, sync);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mb-7">
      <h2 className="text-base font-semibold text-foreground px-[4%] mb-3">{t("Continue Watching")}</h2>
      <div className="flex gap-3 px-[4%] overflow-x-auto scrollbar-hide pb-2">
        {items.map(it => {
          const watchTo =
            it.type === "tv"
              ? `/watch/tv/${it.id}/${it.season ?? 1}/${it.episode ?? 1}`
              : `/watch/movie/${it.id}`;
          const poster = img(it.poster_path, "w500") || "/placeholder.svg";
          return (
            <Link
              key={`${it.type}-${it.id}-${it.season}-${it.episode}`}
              to={watchTo}
              className="group flex-shrink-0 w-[180px]"
            >
              <div className="aspect-video rounded-lg overflow-hidden relative bg-card">
                <img src={poster} alt={it.title} className="w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent flex items-end justify-center pb-3">
                  <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                  </div>
                </div>
                {typeof it.progress === "number" && (
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-black/40">
                    <div className="h-full" style={{ width: `${it.progress}%`, background: "#F0202F" }} />
                  </div>
                )}
              </div>
              <p className="text-[12px] font-medium text-foreground mt-1.5 line-clamp-1">{it.title}</p>
              {it.type === "tv" && (
                <p className="text-[10px] text-muted-foreground">S{it.season} · E{it.episode}</p>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default TmdbContinueRow;