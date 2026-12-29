import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Info, Play, Star } from "lucide-react";
import { img } from "@/lib/tmdb";
import { useT } from "@/lib/i18n";

const Dot = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    aria-label={label}
    className={`h-1.5 rounded-full transition-all ${active ? "w-6 bg-white" : "w-1.5 bg-white/35 hover:bg-white/60"}`}
  />
);

/** Full-bleed rounded hero banner, dulo style. */
const HeroBanner = ({ items = [], type = "movie", isLoading }) => {
  const list = items.filter(Boolean).slice(0, 6);
  const [index, setIndex] = useState(0);
  const t = useT();

  useEffect(() => {
    if (list.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % list.length), 9000);
    return () => window.clearInterval(timer);
  }, [list.length]);

  if (isLoading || list.length === 0) {
    return <div className="mb-4 h-[220px] animate-pulse rounded-2xl bg-card md:h-[260px] lg:h-[280px]" />;
  }

  const item = list[Math.min(index, list.length - 1)];
  const mediaType = item.media_type || type;
  const title = item.title || item.name;
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const backdrop = img(item.backdrop_path, "original") || img(item.poster_path, "w780");
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : null;
  const detailPath = `/${mediaType}/${item.id}`;

  return (
    <section className="relative mb-4 md:mb-5">
      <div className="relative h-[230px] overflow-hidden rounded-2xl bg-card sm:h-[245px] md:h-[260px] lg:h-[280px]">
        {backdrop && <img src={backdrop} alt={title} className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 dulo-hero-fade" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />

        <div className="relative flex h-full flex-col justify-end gap-2 p-4 sm:max-w-[68%] md:max-w-[58%] md:gap-2.5 md:p-6">
          <h1 className="text-xl font-black leading-[1.1] tracking-tight text-white text-shadow-hero sm:text-2xl md:text-3xl lg:text-[34px]">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-white/85 md:text-[13px]">
            {(item.genres || []).slice(0, 2).map((g) => (
              <span key={g.id}>{g.name}</span>
            ))}
            {year && <><span className="text-white/40">•</span><span>{year}</span></>}
            <span className="text-white/40">•</span>
            <span>{mediaType === "tv" ? "Series" : "Movie"}</span>
            {rating && (
              <>
                <span className="text-white/40">•</span>
                <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-white/80 text-white/80" />{rating}</span>
              </>
            )}
            <span className="text-white/40">•</span>
            <span className="font-semibold text-white">#{index + 1} on Cinider today</span>
          </div>
          {item.overview && (
            <p className="line-clamp-2 max-w-xl text-[11px] leading-relaxed text-white/75 md:text-xs">{item.overview}</p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <Link
              to={`/watch/${mediaType}/${item.id}${mediaType === "tv" ? "/1/1" : ""}`}
              className="dulo-pill bg-white px-6 text-black hover:bg-white/85"
            >
              <Play className="h-4 w-4 fill-current" /> {t("Play")}
            </Link>
            <Link
              to={detailPath}
              className="dulo-pill border border-white/15 bg-white/10 px-6 text-white backdrop-blur hover:bg-white/20"
            >
              <Info className="h-4 w-4" /> {t("More info")}
            </Link>
          </div>
        </div>

        <div className="absolute bottom-4 right-5 hidden items-center gap-1.5 md:flex">
          {list.map((entry, i) => (
            <Dot key={entry.id} active={i === index} onClick={() => setIndex(i)} label={`Slide ${i + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;