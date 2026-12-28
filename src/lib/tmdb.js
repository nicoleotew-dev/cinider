import { isKidsMode, KIDS_GENRES } from "@/lib/profiles";
// Centralized TMDB API client. Calls api.themoviedb.org directly from the
// browser with a v3 API key so content keeps loading independently of any
// backend/edge-function availability. Returns normalized shapes.

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY =
  import.meta.env.VITE_TMDB_API_KEY || "bf3a3307a2988a40d147ea1b85bc330b";

export const TMDB_IMG = "https://image.tmdb.org/t/p";

export const img = (path, size = "w500") =>
  path ? `${TMDB_IMG}/${size}${path}` : "";

const normalize = (raw, fallbackType) => ({
  id: raw.id,
  title: raw.title || raw.name || "Untitled",
  original_title: raw.original_title || raw.original_name,
  original_language: raw.original_language,
  poster_path: raw.poster_path,
  backdrop_path: raw.backdrop_path,
  overview: raw.overview || "",
  vote_average: raw.vote_average || 0,
  release_date: raw.release_date,
  first_air_date: raw.first_air_date,
  genre_ids: raw.genre_ids,
  media_type: raw.media_type || fallbackType,
});

export async function tmdb(path, params = {}) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  // Some callers embed a query string in `path` (e.g. "/discover/movie?with_genres=28").
  const [pathname, inlineQuery = ""] = normalized.split("?");
  const search = new URLSearchParams(inlineQuery);
  for (const [k, v] of Object.entries(params)) search.set(k, String(v));
  if (!search.has("language")) search.set("language", "en-US");
  search.set("api_key", TMDB_KEY);
  const res = await fetch(`${TMDB_BASE}${pathname}?${search.toString()}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

export async function fetchList(path, fallbackType) {
  const data = await tmdb(path);
  return kidsFilter((data.results || []).map(r => normalize(r, fallbackType)));
}

/** Like fetchList, but for feeds that are already family-safe (kids rows). */
async function fetchRawList(path, fallbackType) {
  const data = await tmdb(path);
  return (data.results || []).map((r) => normalize(r, fallbackType));
}

/** In Kids profile / parental mode, only family & animation titles are kept. */
export function kidsFilter(items) {
  if (!isKidsMode()) return items;
  return items.filter((i) => !i.adult && (i.genre_ids || []).some((g) => KIDS_GENRES.includes(g)) && !(i.genre_ids || []).some((g) => [27, 53, 80, 10752].includes(g)));
}

// Endpoint shortcuts
export const Trending = {
  moviesWeek: () => fetchList("/trending/movie/week", "movie"),
  tvWeek: () => fetchList("/trending/tv/week", "tv"),
  allDay: () => fetchList("/trending/all/day"),
};
export const Movies = {
  popular: () => fetchList("/movie/popular", "movie"),
  topRated: () => fetchList("/movie/top_rated", "movie"),
  upcoming: () => fetchList("/movie/upcoming", "movie"),
  nowPlaying: () => fetchList("/movie/now_playing", "movie"),
  byGenre: (genreId) => fetchList(`/discover/movie?with_genres=${genreId}&sort_by=popularity.desc`, "movie"),
};
export const TV = {
  popular: () => fetchList("/tv/popular", "tv"),
  topRated: () => fetchList("/tv/top_rated", "tv"),
  airingToday: () => fetchList("/tv/airing_today", "tv"),
  onAir: () => fetchList("/tv/on_the_air", "tv"),
  byGenre: (genreId) => fetchList(`/discover/tv?with_genres=${genreId}&sort_by=popularity.desc`, "tv"),
};

// Animation (movies + TV) and Documentary (movies + TV)
export const Animation = {
  movies: () => fetchList(`/discover/movie?with_genres=16&sort_by=popularity.desc`, "movie"),
  tv: () => fetchList(`/discover/tv?with_genres=16&sort_by=popularity.desc&without_original_language=ja`, "tv"),
  topRated: () => fetchList(`/discover/movie?with_genres=16&sort_by=vote_average.desc&vote_count.gte=200`, "movie"),
  anime: () => fetchList(`/discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc`, "movie"),
  animeTv: () => fetchList(`/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc`, "tv"),
  animeTopRated: () =>
    fetchList(`/discover/movie?with_genres=16&with_original_language=ja&sort_by=vote_average.desc&vote_count.gte=25`, "movie"),
  animeByGenre: (genreId) =>
    fetchList(`/discover/movie?with_genres=16,${genreId}&with_original_language=ja&sort_by=popularity.desc`, "movie"),
  byGenre: (genreId) =>
    fetchList(`/discover/movie?with_genres=16,${genreId}&sort_by=popularity.desc&vote_count.gte=25`, "movie"),
};
export const Documentary = {
  movies: () => fetchList(`/discover/movie?with_genres=99&sort_by=popularity.desc`, "movie"),
  tv: () => fetchList(`/discover/tv?with_genres=99&sort_by=popularity.desc`, "tv"),
  topRated: () => fetchList(`/discover/movie?with_genres=99&sort_by=vote_average.desc&vote_count.gte=100`, "movie"),
};

// Kids shelf: Nickelodeon shows, family films and top-rated kids TV.
export const Kids = {
  nickelodeon: () =>
    fetchRawList(`/discover/tv?with_networks=13&sort_by=popularity.desc&vote_count.gte=5`, "tv"),
  nickToons: () =>
    fetchRawList(`/discover/tv?with_networks=13&with_genres=16&sort_by=popularity.desc&vote_count.gte=5`, "tv"),
  nickTeens: () =>
    fetchRawList(`/discover/tv?with_networks=13&without_genres=16&sort_by=popularity.desc&vote_count.gte=10`, "tv"),
  movies: (certification = "PG") =>
    fetchRawList(
      `/discover/movie?with_genres=10751,16&certification_country=US&certification.lte=${certification}&sort_by=popularity.desc&vote_count.gte=20`,
      "movie",
    ),
  topRated: () =>
    fetchRawList(`/discover/tv?with_genres=10762&sort_by=vote_average.desc&vote_count.gte=150`, "tv"),
  familyNight: () =>
    fetchRawList(`/discover/movie?with_genres=10751&sort_by=vote_average.desc&vote_count.gte=300`, "movie"),
  popular: () => fetchRawList(`/discover/tv?with_genres=16,10762&sort_by=popularity.desc`, "tv"),
  disney: () => fetchRawList(`/discover/tv?with_networks=54,44&sort_by=popularity.desc&vote_count.gte=5`, "tv"),
  cartoonNetwork: () => fetchRawList(`/discover/tv?with_networks=56&sort_by=popularity.desc&vote_count.gte=5`, "tv"),
  jimJam: () => fetchRawList(`/search/tv?query=jim%20jam&include_adult=false`, "tv"),
  dreamworks: () => fetchRawList(`/discover/movie?with_companies=521&sort_by=popularity.desc`, "movie"),
  kungFuPanda: () => fetchRawList(`/search/movie?query=kung%20fu%20panda&include_adult=false`, "movie"),
  avengers: () => fetchRawList(`/search/movie?query=avengers&include_adult=false`, "movie"),
  dcAnimated: () => fetchRawList(`/discover/movie?with_companies=9993&with_genres=16&sort_by=popularity.desc`, "movie"),
  superhero: () => fetchRawList(`/discover/tv?with_keywords=9715&sort_by=popularity.desc&vote_count.gte=5`, "tv"),
  kidsAnime: () =>
    fetchRawList(`/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc&vote_count.gte=20`, "tv"),
};

/** Kids TV by network — the provider page loads these endlessly. */
export const KIDS_PROVIDERS = [
  { id: "nickelodeon", name: "Nickelodeon", network: 13 },
  { id: "nicktoons", name: "Nicktoons", network: 224 },
  { id: "nickjr", name: "Nick Jr.", network: 35 },
  { id: "disney", name: "Disney", network: 54 },
  { id: "disneyxd", name: "Disney XD", network: 44 },
  { id: "cartoon-network", name: "Cartoon Network", network: 56 },
];

/** Endless shows from one kids provider. */
export const providerShows = (network, page = 1) =>
  fetchRawList(`/discover/tv?with_networks=${network}&sort_by=popularity.desc&page=${page}`, "tv");

/** The streaming services the adult Watch by provider page browses. */
export const ADULT_PROVIDERS = [
  { id: "netflix", name: "Netflix", watchId: 8 },
  { id: "prime", name: "Prime Video", watchId: 9 },
  { id: "disney", name: "Disney+", watchId: 337 },
  { id: "max", name: "Max", watchId: 1899 },
  { id: "hulu", name: "Hulu", watchId: 15 },
  { id: "apple", name: "Apple TV+", watchId: 350 },
  { id: "paramount", name: "Paramount+", watchId: 531 },
  { id: "peacock", name: "Peacock", watchId: 386 },
  { id: "crunchyroll", name: "Crunchyroll", watchId: 283 },
  { id: "pluto", name: "Pluto TV", watchId: 300 },
  { id: "tubi", name: "Tubi", watchId: 73 },
  { id: "plex", name: "Plex", watchId: 538 },
  { id: "roku", name: "The Roku Channel", watchId: 207 },
  { id: "starz", name: "Starz", watchId: 43 },
  { id: "bet", name: "BET+", watchId: 175 },
];

/** Endless shows carried by one streaming service. */
export const providerWatchShows = (watchId, page = 1) =>
  fetchRawList(
    `/discover/tv?with_watch_providers=${watchId}&watch_region=US&sort_by=popularity.desc&page=${page}`,
    "tv",
  );

// Official service logos from TMDB's provider list, cached per session.
let watchLogoCache = null;
export const watchProviderLogos = () => {
  if (!watchLogoCache) {
    watchLogoCache = tmdb("/watch/providers/tv?watch_region=US")
      .then((data) =>
        Object.fromEntries((data.results || []).map((entry) => [entry.provider_id, entry.logo_path || ""])),
      )
      .catch(() => ({}));
  }
  return watchLogoCache;
};

// Official network logos come from TMDB's network record, cached per session.
const logoCache = new Map();
export const networkLogo = (networkId) => {
  if (!logoCache.has(networkId)) {
    logoCache.set(
      networkId,
      tmdb(`/network/${networkId}`)
        .then((network) => network?.logo_path || "")
        .catch(() => ""),
    );
  }
  return logoCache.get(networkId);
};

// Detail fetchers
export const movieDetail = (id) =>
  tmdb(`/movie/${id}`, { append_to_response: "credits,reviews,videos,recommendations,similar" });
export const tvDetail = (id) =>
  tmdb(`/tv/${id}`, { append_to_response: "credits,reviews,videos,recommendations,similar" });
export const tvSeason = (id, season) =>
  tmdb(`/tv/${id}/season/${season}`);

// Trailers feed for the TikTok-style Shorts page
export async function fetchTrendingTrailers(limit = 15) {
  const trending = await Trending.allDay();
  const top = trending.slice(0, limit * 2);
  const enriched = await Promise.all(
    top.map(async (m) => {
      try {
        const path = (m.media_type || "movie") === "tv" ? `/tv/${m.id}/videos` : `/movie/${m.id}/videos`;
        const v = await tmdb(path);
        const list = v.results || [];
        const trailer =
          list.find((r) => r.type === "Trailer" && r.site === "YouTube") ||
          list.find((r) => r.type === "Teaser" && r.site === "YouTube") ||
          list.find((r) => r.site === "YouTube");
        return trailer ? { item: m, key: trailer.key } : null;
      } catch {
        return null;
      }
    }),
  );
  return enriched.filter(Boolean).slice(0, limit);
}

// Recommendations / similar (separated endpoints, lighter payload)
export const movieRecommendations = (id) =>
  fetchList(`/movie/${id}/recommendations`, "movie");
export const movieSimilar = (id) =>
  fetchList(`/movie/${id}/similar`, "movie");
export const tvRecommendations = (id) =>
  fetchList(`/tv/${id}/recommendations`, "tv");
export const tvSimilar = (id) =>
  fetchList(`/tv/${id}/similar`, "tv");

// Search & discover
export const searchMulti = (query) =>
  fetchList(`/search/multi?query=${encodeURIComponent(query)}&include_adult=false`);
export const searchMovies = (query, year) =>
  fetchList(
    `/search/movie?query=${encodeURIComponent(query)}&include_adult=false${year ? `&year=${year}` : ""}`,
    "movie",
  );
export const searchTv = (query, year) =>
  fetchList(
    `/search/tv?query=${encodeURIComponent(query)}&include_adult=false${year ? `&first_air_date_year=${year}` : ""}`,
    "tv",
  );
export const discoverMovies = (params = {}) => {
  const qs = new URLSearchParams({ sort_by: "popularity.desc", include_adult: "false" });
  if (params.genreId) qs.set("with_genres", String(params.genreId));
  if (params.year) qs.set("primary_release_year", String(params.year));
  return fetchList(`/discover/movie?${qs.toString()}`, "movie");
};
export const discoverTv = (params = {}) => {
  const qs = new URLSearchParams({ sort_by: "popularity.desc", include_adult: "false" });
  if (params.genreId) qs.set("with_genres", String(params.genreId));
  if (params.year) qs.set("first_air_date_year", String(params.year));
  return fetchList(`/discover/tv?${qs.toString()}`, "tv");
};

// Common genre ids (movie). TV uses partly different ids but action/drama/comedy overlap.
export const GENRES = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  drama: 18,
  family: 10751,
  fantasy: 14,
  horror: 27,
  romance: 10749,
  scifi: 878,
  thriller: 53,
};

export const GENRE_OPTIONS = [
  { label: "Any genre", value: 0 },
  { label: "Action", value: GENRES.action },
  { label: "Adventure", value: GENRES.adventure },
  { label: "Animation", value: GENRES.animation },
  { label: "Comedy", value: GENRES.comedy },
  { label: "Crime", value: GENRES.crime },
  { label: "Drama", value: GENRES.drama },
  { label: "Family", value: GENRES.family },
  { label: "Fantasy", value: GENRES.fantasy },
  { label: "Horror", value: GENRES.horror },
  { label: "Romance", value: GENRES.romance },
  { label: "Sci-Fi", value: GENRES.scifi },
  { label: "Thriller", value: GENRES.thriller },
];