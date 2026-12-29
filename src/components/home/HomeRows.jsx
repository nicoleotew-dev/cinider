import { useQuery } from "@tanstack/react-query";
import TmdbRow from "@/components/TmdbRow";
import TmdbContinueRow from "@/components/TmdbContinueRow";
import ProviderStrip from "@/components/home/ProviderStrip";
import AdSlot from "@/components/ads/AdSlot";
import { usePersonalization } from "@/lib/personalization";
import { useSettings } from "@/hooks/useSettings";
import {
  Animation, GENRES, Movies, TV, Trending, fetchList, movieRecommendations, movieSimilar,
  tvRecommendations, tvSimilar,
} from "@/lib/tmdb";

const opts = { staleTime: 1000 * 60 * 30, gcTime: 1000 * 60 * 60 * 6 };

const useRow = (key, fn) => {
  const { data, isLoading } = useQuery({ queryKey: ["home", key], queryFn: fn, ...opts });
  return { items: data, isLoading };
};

/** The home shelves, top to bottom, in the order the viewer expects them. */
const HomeRows = () => {
  const { settings } = useSettings();
  const personal = settings.recommendations !== false;
  const { watch } = usePersonalization();
  const seed = watch[0];

  const because = useQuery({
    queryKey: ["home", "because", seed?.type, seed?.id],
    queryFn: () => (seed.type === "tv" ? tvRecommendations(seed.id) : movieRecommendations(seed.id)),
    enabled: personal && Boolean(seed),
    ...opts,
  });

  const nextFavourite = useQuery({
    queryKey: ["home", "next-favourite", seed?.type, seed?.id],
    queryFn: () => (seed.type === "tv" ? tvSimilar(seed.id) : movieSimilar(seed.id)),
    enabled: personal && Boolean(seed),
    ...opts,
  });

  const trendingToday = useRow("trending-today", Trending.allDay);
  const popularMovies = useRow("popular-movies", Movies.popular);
  const popularTv = useRow("popular-tv", TV.popular);
  const actionAdventure = useRow("action-adventure", () => fetchList("/discover/movie?with_genres=28,12&sort_by=popularity.desc", "movie"));
  const trendingWeek = useRow("trending-week", () => fetchList("/trending/all/week"));
  const topRatedMovies = useRow("top-rated-movies", Movies.topRated);
  const animeSpotlight = useRow("anime-spotlight", Animation.animeTv);
  const comedyNight = useRow("comedy-night", () => Movies.byGenre(GENRES.comedy));
  const hiddenGems = useRow("hidden-gems", () => fetchList("/discover/movie?sort_by=vote_average.desc&vote_count.gte=50&vote_count.lte=800", "movie"));
  const thrillerMystery = useRow("thriller-mystery", () => fetchList("/discover/movie?with_genres=53,9648&sort_by=popularity.desc", "movie"));
  const recentlyAdded = useRow("recently-added", () => fetchList("/discover/movie?sort_by=primary_release_date.desc&vote_count.gte=10", "movie"));
  const scifiFantasy = useRow("scifi-fantasy", () => fetchList("/discover/movie?with_genres=878,14&sort_by=popularity.desc", "movie"));
  const topRatedSeries = useRow("top-rated-series", TV.topRated);
  const romanceDrama = useRow("romance-drama", () => fetchList("/discover/movie?with_genres=10749,18&sort_by=popularity.desc", "movie"));
  const mostWatched = useRow("most-watched", () => fetchList("/trending/movie/week", "movie"));
  const horror = useRow("horror", () => Movies.byGenre(GENRES.horror));
  const animationFamily = useRow("animation-family", () => fetchList("/discover/movie?with_genres=16,10751&sort_by=popularity.desc", "movie"));
  const acclaimed = useRow("acclaimed", () => fetchList("/discover/movie?sort_by=vote_average.desc&vote_count.gte=1000", "movie"));
  const comingSoon = useRow("coming-soon", Movies.upcoming);
  const editorsPicks = useRow("editors-picks", () => fetchList("/discover/tv?sort_by=vote_average.desc&vote_count.gte=500", "tv"));

  const madeFor = personal
    ? [...(because.data || []), ...(popularMovies.items || [])].slice(0, 20)
    : trendingToday.items || [];

  return (
    <>
      <TmdbContinueRow />

      <TmdbRow
        title={personal ? "Made for You" : "Start Watching"}
        items={madeFor}
        isLoading={personal ? because.isLoading : trendingToday.isLoading}
        type={seed?.type || "movie"}
      />

      <TmdbRow title="Trending Today" items={trendingToday.items} isLoading={trendingToday.isLoading} type="movie" />

      <TmdbRow title="Popular Movies" items={popularMovies.items} isLoading={popularMovies.isLoading} type="movie" viewAll="/movies" />

      <TmdbRow title="Popular TV Series" items={popularTv.items} isLoading={popularTv.isLoading} type="tv" viewAll="/tv" />

      {personal && seed && (
        <TmdbRow title="Your Next Favourite" items={nextFavourite.data} isLoading={nextFavourite.isLoading} type={seed.type} />
      )}

      <TmdbRow title="Action & Adventure" items={actionAdventure.items} isLoading={actionAdventure.isLoading} type="movie" viewAll="/movies" />

      <AdSlot />

      <TmdbRow title="Trending This Week" items={trendingWeek.items} isLoading={trendingWeek.isLoading} type="movie" />

      <TmdbRow title="Top Rated Movies" items={topRatedMovies.items} isLoading={topRatedMovies.isLoading} type="movie" viewAll="/movies" />

      <TmdbRow title="Anime Spotlight" items={animeSpotlight.items} isLoading={animeSpotlight.isLoading} type="tv" viewAll="/animation" />

      <TmdbRow title="Comedy Night" items={comedyNight.items} isLoading={comedyNight.isLoading} type="movie" />

      <TmdbRow title="Hidden Gems" items={hiddenGems.items} isLoading={hiddenGems.isLoading} type="movie" />

      <TmdbRow title="Thriller & Mystery" items={thrillerMystery.items} isLoading={thrillerMystery.isLoading} type="movie" />

      <TmdbRow title="Recently Added" items={recentlyAdded.items} isLoading={recentlyAdded.isLoading} type="movie" />

      <TmdbRow title="Sci-Fi & Fantasy" items={scifiFantasy.items} isLoading={scifiFantasy.isLoading} type="movie" />

      <TmdbRow title="Top Rated Series" items={topRatedSeries.items} isLoading={topRatedSeries.isLoading} type="tv" viewAll="/tv" />

      <TmdbRow title="Romance & Drama" items={romanceDrama.items} isLoading={romanceDrama.isLoading} type="movie" />

      <TmdbRow title="Most Watched on Cinider" items={mostWatched.items} isLoading={mostWatched.isLoading} type="movie" />

      <TmdbRow title="Horror & Dark Stories" items={horror.items} isLoading={horror.isLoading} type="movie" />

      <TmdbRow title="Animation & Family" items={animationFamily.items} isLoading={animationFamily.isLoading} type="movie" />

      <ProviderStrip />

      <TmdbRow title="Critically Acclaimed" items={acclaimed.items} isLoading={acclaimed.isLoading} type="movie" />

      <TmdbRow title="Coming Soon" items={comingSoon.items} isLoading={comingSoon.isLoading} type="movie" />

      <TmdbRow title="Editor's Picks" items={editorsPicks.items} isLoading={editorsPicks.isLoading} type="tv" viewAll="/tv" />
    </>
  );
};

export default HomeRows;