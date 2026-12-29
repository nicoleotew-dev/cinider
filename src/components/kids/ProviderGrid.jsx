import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { img, kidsFilter, providerShows, providerWatchShows } from "@/lib/tmdb";

const Card = ({ item }) => {
  const poster = img(item.poster_path, "w342");
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : "";
  return (
    <Link to={`/tv/${item.id}`} className="group block outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-foreground/[0.05] ring-1 ring-border transition group-hover:ring-primary">
        {poster ? (
          <img src={poster} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center text-[10px] font-black text-muted-foreground">No art</span>
        )}
        {rating && (
          <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-accent">
            <Star className="h-2.5 w-2.5 fill-current" /> {rating}
          </span>
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 block text-[12px] font-semibold text-foreground">{item.title}</span>
    </Link>
  );
};

/** Endless shows from one provider. */
export default function ProviderGrid({ provider }) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef(null);

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [provider.id]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const load = provider.watchId
      ? providerWatchShows(provider.watchId, page)
      : providerShows(provider.network, page);
    load
      .then((list) => {
        if (!alive) return;
        const safe = kidsFilter(list);
        setItems((prev) => {
          const seen = new Set(prev.map((entry) => entry.id));
          return [...prev, ...safe.filter((entry) => !seen.has(entry.id))];
        });
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [provider.network, provider.watchId, page]);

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
      <div className="grid grid-cols-4 gap-3">
        {items.map((item) => (
          <Card key={`${provider.id}-${item.id}`} item={item} />
        ))}
        {loading &&
          Array.from({ length: 8 }).map((_, index) => (
            <div key={`skeleton-${index}`} className="aspect-[2/3] animate-pulse rounded-xl bg-foreground/[0.05]" />
          ))}
      </div>
      {!loading && items.length === 0 && (
        <p className="rounded-xl border border-border bg-card/40 px-4 py-8 text-center text-[12.5px] text-muted-foreground">
          No shows from this provider right now.
        </p>
      )}
      <div ref={sentinel} className="h-8" />
    </div>
  );
}