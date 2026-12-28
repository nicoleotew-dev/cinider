import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { useMyList, toggleMyList } from "@/hooks/useMyList";
import { Bookmark, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { img } from "@/lib/tmdb";
import { loadTmdbWatchlist, removeTmdbWatchlist } from "@/lib/remoteLink";

const SavedCard = ({ item }) => {
  const type = item.type || item.media_type || (item.first_air_date ? "tv" : "movie");
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : "";
  const poster = img(item.poster_path, "w342");

  return (
    <div className="group relative">
      <Link
        to={`/watch/${type}/${item.id}`}
        className="block overflow-hidden rounded-xl bg-card outline-none focus-visible:ring-4 focus-visible:ring-primary"
      >
        <span className="relative block aspect-[2/3] w-full bg-muted">
          {poster ? (
            <img src={poster} alt={title} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center px-2 text-center text-[11px] font-bold text-muted-foreground">
              {title}
            </span>
          )}
          <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9.5px] font-black uppercase tracking-wide text-white">
            {type === "tv" ? "Series" : "Movie"}
          </span>
          {rating && (
            <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-black/70 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-300">
              <Star className="h-2.5 w-2.5 fill-current" /> {rating}
            </span>
          )}
        </span>
      </Link>

      <button
        onClick={() => toggleMyList({ id: item.id })}
        aria-label={`Remove ${title}`}
        className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-background/90 text-muted-foreground transition hover:text-destructive"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <p className="mt-1.5 truncate text-[12.5px] font-semibold text-foreground">{title}</p>
      <p className="truncate text-[11px] text-muted-foreground">{year || "—"}</p>
    </div>
  );
};

const MyListPage = () => {
  const list = useMyList();
  const [titles, setTitles] = useState(loadTmdbWatchlist);
  useEffect(() => {
    const f = () => setTitles(loadTmdbWatchlist());
    window.addEventListener("mylist-updated", f);
    return () => window.removeEventListener("mylist-updated", f);
  }, []);

  return (
    <AppLayout>
      <SEO title="Watchlist – Cinider" description="Your saved movies and shows on Cinider — pick up where you left off." />
      <div className="px-1 pb-4 pt-2">
        <h1 className="mb-1 text-2xl font-bold text-foreground">Watchlist</h1>
        <p className="text-sm text-muted-foreground">
          {list.length} saved video{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {titles.length > 0 && (
        <div className="grid grid-cols-3 gap-3 pb-6 sm:grid-cols-5 lg:grid-cols-8">
          {titles.map((t) => (
            <div key={`${t.kind}-${t.id}`} className="group relative">
              <Link
                to={t.kind === "tv" ? `/watch/tv/${t.id}/1/1` : `/watch/movie/${t.id}`}
                className="block overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <img src={img(t.poster, "w300")} alt={t.title} className="aspect-[2/3] w-full object-cover" />
              </Link>
              <p className="mt-1 truncate text-xs font-semibold text-foreground">{t.title}</p>
              <button
                onClick={() => removeTmdbWatchlist(t.kind, t.id)}
                aria-label={`Remove ${t.title}`}
                className="absolute right-1 top-1 rounded-full bg-background/80 p-1 text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {list.length === 0 && titles.length > 0 ? null : list.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-muted-foreground">
          <Bookmark className="h-12 w-12" />
          <p className="text-sm font-medium">Your watchlist is empty</p>
          <p className="text-xs">Tap Add to watchlist on any title to save it here</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 pb-8 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((item) => (
            <SavedCard key={`${item.type}-${item.id}`} item={item} />
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default MyListPage;