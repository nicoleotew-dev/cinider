import { Fragment, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import TmdbCard from "@/components/TmdbCard";
import { Search, Flame, Star, Play, X, ChevronUp, Keyboard } from "lucide-react";
import TvKeyboard from "@/components/TvKeyboard";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { recordSearch } from "@/lib/personalization";
import { BRAND_LOGO_SRC } from "@/lib/brand";

import InlineAdRow from "@/components/InlineAdRow";
import { BRAND_PROVIDER_MAP } from "@/components/StreamingBrandsRow";

import {
  searchMovies,
  searchTv,
  searchMulti,
  discoverMovies,
  discoverTv,
  GENRES,
  img,
  tmdb,
  kidsFilter,
} from "@/lib/tmdb";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Movies", value: "movies" },
  { label: "Series", value: "series" },
  { label: "Anime", value: "anime" },
  { label: "Animation", value: "animation" },
];

const isAnime = (item) =>
  item.genre_ids?.includes(GENRES.animation) && item.original_language === "ja";
const isAnimation = (item) =>
  item.genre_ids?.includes(GENRES.animation) && !isAnime(item);

const SponsoredLabel = () => (
  <p className="text-[9px] uppercase tracking-[0.18em] text-white/45 font-semibold mb-1.5">
    Sponsored · Featured placements
  </p>
);

const SkeletonRow = () => (
  <div
    className="w-full flex items-center gap-3 p-2 rounded-xl animate-pulse"
    style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.06)" }}
  >
    <div className="w-[58px] h-[82px] rounded-lg bg-white/5 flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-3/4 rounded bg-white/10" />
      <div className="h-2.5 w-1/3 rounded bg-white/10" />
      <div className="h-2.5 w-1/4 rounded bg-white/10" />
    </div>
  </div>
);

const BrandedLoadingState = ({ label = "Loading…" }) => (
  <div className="space-y-2 pb-4">
    <div className="flex flex-col items-center justify-center gap-2 py-4">
      <img src={BRAND_LOGO_SRC} alt="Cinider" className="h-12 w-12 animate-pulse rounded-xl" />
      <p className="text-[11px] uppercase tracking-[0.25em] text-white/50 font-semibold">{label}</p>
    </div>
    {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
  </div>
);

const useDebounced = (value, delay = 250) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
};

/**
 * Look up the top matching person by name and merge their movie/tv credits.
 * Returns empty lists when the query doesn't match a real person so short or
 * generic queries don't derail regular title search.
 */
async function fetchPersonFilmography(query) {
  try {
    const q = query.trim();
    if (q.length < 3 || !/\s|^[A-Z]/.test(q)) return { movies: [], tv: [] };
    const searchRes = await tmdb(`/search/person`, { query: q, include_adult: "false" });
    const person = (searchRes?.results || []).find((p) => (p.known_for_department || "").toLowerCase() === "acting")
      || searchRes?.results?.[0];
    if (!person?.id) return { movies: [], tv: [] };
    const credits = await tmdb(`/person/${person.id}/combined_credits`);
    const cast = credits?.cast || [];
    const movies = cast
      .filter((c) => c.media_type === "movie")
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 24)
      .map((c) => ({ ...c, media_type: "movie" }));
    const tv = cast
      .filter((c) => c.media_type === "tv")
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 24)
      .map((c) => ({ ...c, title: c.name, media_type: "tv" }));
    return { movies, tv };
  } catch {
    return { movies: [], tv: [] };
  }
}

const ResultRow = ({ item, onClick, index }) => {
  const title = item.title || item.name || "Untitled";
  const date = item.release_date || item.first_air_date || "";
  const poster = item.poster_path || item.backdrop_path;
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/5 transition-colors"
      style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      {index !== undefined && (
        <span className="w-4 shrink-0 text-center text-[10px] font-black text-white/35">{index + 1}</span>
      )}
      <div className="relative w-[58px] h-[82px] rounded-lg overflow-hidden bg-black flex-shrink-0">
        {poster ? (
          <img src={img(poster, "w200")} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-white/25 text-[9px]">No art</div>
        )}
        <span className="absolute bottom-1 right-1 grid place-items-center w-5 h-5 rounded-full bg-[#F0202F]">
          <Play className="w-2.5 h-2.5 text-white fill-white" />
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-[13px] font-bold text-white truncate">{title}</h3>
        <p className="text-[10.5px] text-white/55 mt-0.5">
          {item._type === "tv" ? "Series" : "Movie"}{date ? ` · ${date.slice(0, 4)}` : ""}
        </p>
        {!!item.vote_average && (
          <p className="text-[10.5px] text-amber-400 mt-0.5 flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400" /> {item.vote_average.toFixed(1)}
          </p>
        )}
        {item.overview && (
          <p className="text-[10px] text-white/40 mt-1 line-clamp-2">{item.overview}</p>
        )}
      </div>
    </button>
  );
};

const ExploreCard = ({ item, onClick }) => {
  const title = item.title || item.name || "Untitled";
  const date = item.release_date || item.first_air_date || "";
  const poster = item.poster_path || item.backdrop_path;
  return (
    <button
      onClick={onClick}
      className="text-left rounded-xl overflow-hidden hover:scale-[1.02] transition-transform"
      style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="relative w-full aspect-[2/3] bg-black">
        {poster ? (
          <img src={img(poster, "w300")} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-white/25 text-[9px]">No art</div>
        )}
        <span className="absolute bottom-1 right-1 grid place-items-center w-5 h-5 rounded-full bg-[#F0202F]">
          <Play className="w-2.5 h-2.5 text-white fill-white" />
        </span>
        {!!item.vote_average && (
          <span className="absolute top-1 left-1 flex items-center gap-0.5 px-1 py-0.5 rounded bg-black/70 text-[9px] font-semibold text-amber-400">
            <Star className="w-2.5 h-2.5 fill-amber-400" /> {item.vote_average.toFixed(1)}
          </span>
        )}
      </div>
      <div className="p-1.5">
        <h3 className="text-[11px] font-bold text-white line-clamp-1 leading-tight">{title}</h3>
        <p className="text-[9.5px] text-white/55 mt-0.5 line-clamp-1">
          {item._type === "tv" ? "Series" : "Movie"}{date ? ` · ${date.slice(0, 4)}` : ""}
        </p>
      </div>
    </button>
  );
};

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const providerSlug = searchParams.get("provider") || "";
  const provider = providerSlug ? BRAND_PROVIDER_MAP[providerSlug] : undefined;
  const [query, setQuery] = useState(initialQ);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [filter, setFilter] = useState("all");
  const [barOpen, setBarOpen] = useState(true);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const debouncedQuery = useDebounced(query, 300);

  // Results update live as the user types (keyboard or remote) — no dropdown.
  useEffect(() => {
    const q = debouncedQuery.trim();
    setSearchQuery(q);
    setSearchParams(q ? { q } : {}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const { data: results = [], isFetching } = useQuery({
    queryKey: ["mixed-search", searchQuery, provider?.providerId ?? 0],
    queryFn: async () => {
      const discoverArgs = provider?.providerId
        ? { with_watch_providers: provider.providerId, watch_region: "US" }
        : {};
      // When searching by text, also look up people so that queries like
      // "Tom Hanks" or "Zendaya" return that actor's filmography.
      const q = searchQuery.trim();
      const [movies, tv, personFilmography] = await Promise.all([
        q ? searchMovies(searchQuery) : discoverMovies(discoverArgs),
        q ? searchTv(searchQuery) : discoverTv(discoverArgs),
        q ? fetchPersonFilmography(q) : Promise.resolve({ movies: [], tv: [] }),
      ]);
      // Merge person credits into their respective buckets, deduped by id.
      const seen = new Set();
      const dedup = (list, t) =>
        list.filter((x) => {
          const k = `${t}-${x.id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      const mergedMovies = kidsFilter(dedup([...movies, ...personFilmography.movies], "movie"));
      const mergedTv = kidsFilter(dedup([...tv, ...personFilmography.tv], "tv"));
      const decorated = [
        ...mergedMovies.map((m) => {
          let bucket = "movies";
          if (isAnime(m)) bucket = "anime";
          else if (isAnimation(m)) bucket = "animation";
          return { ...m, _type: "movie", _bucket: bucket };
        }),
        ...mergedTv.map((t) => {
          let bucket = "series";
          if (isAnime(t)) bucket = "anime";
          else if (isAnimation(t)) bucket = "animation";
          return { ...t, _type: "tv", _bucket: bucket };
        }),
      ];
      return decorated.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    },
    staleTime: 1000 * 60 * 10,
  });

  // Related fallback when a query yields no exact hits — searches with the
  // first meaningful token so users still see relevant results.
  const { data: related = [] } = useQuery({
    queryKey: ["related-search", searchQuery],
    enabled: !!searchQuery.trim() && results.length === 0 && !isFetching,
    queryFn: async () => {
      const token = searchQuery.trim().split(/\s+/).filter((t) => t.length > 2)[0] || searchQuery.trim();
      const multi = await searchMulti(token);
      return multi
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .slice(0, 12)
        .map((r) => ({ ...r, _type: r.media_type, _bucket: "all" }));
    },
    staleTime: 1000 * 60 * 10,
  });

  // Top searches / trending suggestions for empty state
  const { data: trending = [] } = useQuery({
    queryKey: ["search-trending"],
    queryFn: async () => {
      const [m, t] = await Promise.all([discoverMovies({}), discoverTv({})]);
      return [
        ...m.slice(0, 8).map((x) => ({ ...x, _type: "movie" })),
        ...t.slice(0, 8).map((x) => ({ ...x, _type: "tv" })),
      ];
    },
    staleTime: 1000 * 60 * 30,
  });

  const filtered = useMemo(
    () => results.filter((r) => (filter === "all" ? true : r._bucket === filter)),
    [results, filter],
  );

  const handleSearch = (q) => {
    recordSearch(q);
    setSearchQuery(q.trim());
    setSearchParams(q.trim() ? { q: q.trim() } : {});
  };

  const clearQuery = () => {
    setQuery("");
    setSearchQuery("");
    setSearchParams({}, { replace: true });
  };

  const openItem = (item) =>
    navigate(item._type === "tv" ? `/tv/${item.id}` : `/movie/${item.id}`);

  const showExplore = !searchQuery;
  const headerTitle = provider ? `${provider.label} picks` : "Trending now";

  return (
    <AppLayout>
      <SEO
        title={searchQuery ? `${searchQuery} – Search – Cinider` : "Explore – Cinider"}
        description={searchQuery ? `Search results for "${searchQuery}" on Cinider.` : "Explore movies, TV series, anime and animation on Cinider."}
      />
      <div className="pt-1">
        {/* Search bar: results update live underneath as you type */}
        <div className="mx-auto mb-4 w-full max-w-2xl">
          {barOpen ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-white/55" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") handleSearch(query); }}
                placeholder="Search"
                aria-label="Search"
                className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-white outline-none placeholder:font-medium placeholder:text-white/40"
              />
              {query && (
                <button
                  onClick={clearQuery}
                  aria-label="Clear search"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-white/70 transition hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={() => setKeyboardOpen((value) => !value)}
                aria-label={keyboardOpen ? "Hide keyboard" : "Show keyboard"}
                title="On-screen keyboard"
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition ${
                  keyboardOpen ? "bg-white text-black" : "bg-white/10 text-white/70 hover:text-white"
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setBarOpen(false)}
                aria-label="Hide search bar"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-white/70 transition hover:text-white"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setBarOpen(true)}
              className="mb-3 flex w-full items-center gap-2.5 rounded-xl bg-white/[0.07] px-3.5 py-2.5 text-[13px] font-semibold text-white/60 outline-none transition hover:text-white"
            >
              <Search className="h-4 w-4 shrink-0" /> Show search bar
            </button>
          )}

        </div>

        {barOpen && keyboardOpen && (
          <div className="mx-auto mb-4 w-full max-w-2xl">
            <TvKeyboard value={query} onChange={setQuery} onSearch={() => handleSearch(query)} />
          </div>
        )}

        <section className="min-w-0">
          {showExplore ? (
            <div>
              <div className="mb-3 flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-white">{headerTitle}</h2>
              </div>
              {isFetching && results.length === 0 ? (
                <BrandedLoadingState label="Loading trending" />
              ) : (
                <div className="grid grid-cols-3 gap-2 pb-4 sm:grid-cols-5">
                  {results.slice(0, 24).map((m) => (
                    <ExploreCard key={`sg-${m._type}-${m.id}`} item={m} onClick={() => openItem(m)} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Type filter chips */}
              <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide">
                {FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`px-3 py-1 rounded-full text-[10.5px] font-medium whitespace-nowrap transition-all ${filter === f.value ? "text-white" : "text-white/60 border border-white/10"}`}
                    style={filter === f.value ? { background: "#F0202F" } : { background: "#141414" }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {isFetching ? (
                <BrandedLoadingState label="Searching" />
              ) : filtered.length === 0 ? (
                <div className="py-8 flex flex-col items-center text-center">
                  <img src={BRAND_LOGO_SRC} alt="" className="h-14 w-14 mb-3 rounded-xl opacity-90" />
                  <p className="text-sm font-semibold text-white">No exact matches</p>
                  <p className="text-xs text-white/55 mt-1 mb-5">
                    {related.length > 0 ? `Showing related results for "${searchQuery}"` : `Nothing matches "${searchQuery}". Here's what's trending.`}
                  </p>
                  {(related.length > 0 ? related : trending).length > 0 && (
                    <div className="text-left w-full">
                      <h3 className="text-[11px] font-semibold text-white/80 mb-2">
                        {related.length > 0 ? "Related results" : "You might like"}
                      </h3>
                      <div className="space-y-2">
                        {(related.length > 0 ? related : trending).slice(0, 12).map((m) => (
                          <ResultRow
                            key={`sgg-${m._type}-${m.id}`}
                            item={{ ...m, _bucket: "all" }}
                            onClick={() => navigate(m._type === "tv" ? `/tv/${m.id}` : `/movie/${m.id}`)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <p className="text-[10px] text-white/50 mb-2">
                    {filtered.length} result{filtered.length === 1 ? "" : "s"} for "{searchQuery}"
                  </p>
                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-4 pb-4 sm:grid-cols-5">
                    {filtered.map((item, i) => (
                      <Fragment key={`${item._type}-${item.id}`}>
                        <TmdbCard fill item={item} type={item._type} />
                        {(i + 1) % 25 === 0 && i < filtered.length - 1 && (
                          <div className="col-span-full my-2">
                            <SponsoredLabel />
                            <InlineAdRow count={4} />
                          </div>
                        )}
                      </Fragment>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default SearchPage;