import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { tmdb, img, kidsFilter } from "@/lib/tmdb";
import { useSettings } from "@/hooks/useSettings";

const COLS = { 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6" };

const PosterCard = ({ item, kind, showRating, showYear }) => {
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const poster = img(item.poster_path, "w342");
  const rating = showRating && item.vote_average ? Number(item.vote_average).toFixed(1) : "";

  return (
    <Link
      to={`/${kind === "tv" ? "tv" : "movie"}/${item.id}`}
      className="group block outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10 transition group-hover:ring-primary">
        {poster ? (
          <img src={poster} alt={title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center text-[10px] font-black text-muted-foreground">No art</span>
        )}
        {rating && (
          <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-accent">
            <Star className="h-2.5 w-2.5 fill-current" /> {rating}
          </span>
        )}
      </span>
      <span className="mt-1.5 block truncate text-[12px] font-semibold text-foreground">{title}</span>
      {showYear && <span className="block text-[10.5px] text-muted-foreground">{year || "—"}</span>}
    </Link>
  );
};

/** Endless four-across catalogue that keeps loading as the page scrolls. */
export default function InfiniteCatalog({ kind = "movie", providerId = null }) {
  const { settings } = useSettings();
  const columns = COLS[Number(settings.gridColumns)] || COLS[4];
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const sort_by = page % 3 === 0 ? "vote_count.desc" : "popularity.desc";
    const params = { page, sort_by, include_adult: "false" };
    if (providerId) {
      params.with_watch_providers = providerId;
      params.watch_region = "US";
    }
    tmdb(`/discover/${kind}`, params)
      .then((res) => {
        if (!alive) return;
        const list = kidsFilter((res.results || []).map((raw) => ({ ...raw, media_type: raw.media_type || kind })));
        setItems((prev) => {
          const seen = new Set(prev.map((entry) => entry.id));
          return [...prev, ...list.filter((entry) => !seen.has(entry.id))];
        });
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [kind, page, providerId]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setPage((value) => value + 1);
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div>
      <div className={`grid ${columns} gap-3`}>
        {items.map((item) => (
          <PosterCard
            key={`${kind}-${item.id}`}
            item={item}
            kind={kind}
            showRating={settings.showRatings !== false}
            showYear={settings.showYear !== false}
          />
        ))}
        {loading &&
          Array.from({ length: 8 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.05]" />
          ))}
      </div>
      <div ref={sentinel} className="h-8" />
    </div>
  );
}