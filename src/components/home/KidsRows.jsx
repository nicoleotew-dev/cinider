import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Youtube } from "lucide-react";
import TmdbRow from "@/components/TmdbRow";
import TmdbContinueRow from "@/components/TmdbContinueRow";
import ProviderStrip from "@/components/home/ProviderStrip";
import { Kids, fetchList, movieRecommendations, tvRecommendations } from "@/lib/tmdb";
import { kidsAge } from "@/lib/profiles";
import { usePersonalization } from "@/lib/personalization";

const opts = { staleTime: 1000 * 60 * 30, gcTime: 1000 * 60 * 60 * 6 };

const useRow = (key, fn) => {
  const { data, isLoading } = useQuery({ queryKey: ["kids", key], queryFn: fn, ...opts });
  return { items: data, isLoading };
};

/** YouTube Kids shelf: one card that opens the full kids video feed. */
const YoutubeKidsRow = () => (
  <section className="mb-6 md:mb-8">
    <h2 className="mb-3 text-[17px] font-bold tracking-tight text-foreground md:text-[21px]">YouTube Kids</h2>
    <Link
      to="/youtube-kids"
      className="flex w-[220px] flex-col gap-2 rounded-xl bg-primary/15 p-4 outline-none transition hover:bg-primary/25 focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
        <Youtube className="h-5 w-5" />
      </span>
      <span className="text-[14px] font-bold text-foreground">Open YouTube Kids</span>
      <span className="text-[11.5px] text-muted-foreground">Safe videos picked for kids</span>
    </Link>
  </section>
);

/**
 * Kids home: featured picks, continue watching, made for you, cartoons, movies,
 * family night, the kids networks and franchise collections — in this order.
 */
const KidsRows = () => {
  const age = kidsAge();
  const certification = age && age <= 6 ? "G" : "PG";
  const { watch } = usePersonalization();
  const seed = watch[0];

  const madeFor = useQuery({
    queryKey: ["kids", "made", seed?.type, seed?.id],
    queryFn: () =>
      seed
        ? seed.type === "tv"
          ? tvRecommendations(seed.id)
          : movieRecommendations(seed.id)
        : Kids.popular(),
    ...opts,
  });

  const featured = useRow("featured", Kids.popular);
  const cartoons = useRow("cartoons", () => fetchList("/discover/tv?with_genres=16&sort_by=popularity.desc&vote_count.gte=50", "tv"));
  const movies = useRow("movies", () => Kids.movies(certification));
  const kidsTv = useRow("kids-tv", Kids.topRated);
  const family = useRow("family", Kids.familyNight);
  const anime = useRow("anime", Kids.kidsAnime);
  const educational = useRow("educational", () => fetchList("/discover/tv?with_genres=10762,99&sort_by=popularity.desc", "tv"));
  const animals = useRow("animals", () => fetchList("/search/multi?query=animals&include_adult=false"));
  const superhero = useRow("superhero", Kids.superhero);
  const disney = useRow("disney", Kids.disney);
  const nickelodeon = useRow("nickelodeon", Kids.nickelodeon);
  const cartoonNetwork = useRow("cartoon-network", Kids.cartoonNetwork);
  const dreamworks = useRow("dreamworks", Kids.dreamworks);
  const pixar = useRow("pixar", () => fetchList("/discover/movie?with_companies=3&sort_by=popularity.desc", "movie"));
  const classics = useRow("classics", () => fetchList("/discover/tv?with_genres=16&sort_by=first_air_date.asc&vote_count.gte=100", "tv"));
  const funny = useRow("funny", () => fetchList("/discover/movie?with_genres=35,10751&sort_by=popularity.desc", "movie"));
  const adventure = useRow("adventure", () => fetchList("/discover/tv?with_genres=12,16&sort_by=popularity.desc", "tv"));
  const fantasy = useRow("fantasy", () => fetchList("/discover/movie?with_genres=14,10751&sort_by=popularity.desc", "movie"));
  const music = useRow("music", () => fetchList("/discover/movie?with_genres=10402,10751&sort_by=popularity.desc", "movie"));
  const newArrivals = useRow("new-arrivals", () => fetchList("/discover/movie?with_genres=10751,16&sort_by=primary_release_date.desc", "movie"));
  const characters = useRow("characters", () => fetchList("/discover/movie?with_genres=10751,16&sort_by=vote_count.desc", "movie"));
  const parentApproved = useRow("parent-approved", () => fetchList("/discover/movie?certification_country=US&certification.lte=G&sort_by=vote_average.desc&vote_count.gte=200", "movie"));

  return (
    <>
      <TmdbRow title="Featured Kids Picks" items={featured.items} isLoading={featured.isLoading} type="tv" viewAll="/kids" />

      <TmdbContinueRow />

      <TmdbRow title="Made for You" items={madeFor.data} isLoading={madeFor.isLoading} type={seed?.type || "tv"} />

      <TmdbRow title="Popular Cartoons" items={cartoons.items} isLoading={cartoons.isLoading} type="tv" viewAll="/kids" />

      <TmdbRow title="Kids Movies" items={movies.items} isLoading={movies.isLoading} type="movie" viewAll="/movies" />

      <TmdbRow title="Kids TV Series" items={kidsTv.items} isLoading={kidsTv.isLoading} type="tv" viewAll="/kids" />

      <TmdbRow title="Family Night" items={family.items} isLoading={family.isLoading} type="movie" />

      <ProviderStrip />

      <TmdbRow title="Age-Appropriate Anime" items={anime.items} isLoading={anime.isLoading} type="tv" />

      <YoutubeKidsRow />

      <TmdbRow title="Educational Shows" items={educational.items} isLoading={educational.isLoading} type="tv" />

      <TmdbRow title="Animal Adventures" items={animals.items} isLoading={animals.isLoading} type="movie" />

      <TmdbRow title="Superhero Adventures" items={superhero.items} isLoading={superhero.isLoading} type="tv" />

      <TmdbRow title="Disney Collection" items={disney.items} isLoading={disney.isLoading} type="tv" viewAll="/providers" />

      <TmdbRow title="Nickelodeon Collection" items={nickelodeon.items} isLoading={nickelodeon.isLoading} type="tv" viewAll="/providers" />

      <TmdbRow title="Cartoon Network Collection" items={cartoonNetwork.items} isLoading={cartoonNetwork.isLoading} type="tv" viewAll="/providers" />

      <TmdbRow title="DreamWorks Collection" items={dreamworks.items} isLoading={dreamworks.isLoading} type="movie" />

      <TmdbRow title="Pixar Collection" items={pixar.items} isLoading={pixar.isLoading} type="movie" />

      <TmdbRow title="Classic Cartoons" items={classics.items} isLoading={classics.isLoading} type="tv" />

      <TmdbRow title="Funny & Comedy" items={funny.items} isLoading={funny.isLoading} type="movie" />

      <TmdbRow title="Adventure Time" items={adventure.items} isLoading={adventure.isLoading} type="tv" />

      <TmdbRow title="Fantasy & Magic" items={fantasy.items} isLoading={fantasy.isLoading} type="movie" />

      <TmdbRow title="Music & Dance" items={music.items} isLoading={music.isLoading} type="movie" />

      <TmdbRow title="New Arrivals" items={newArrivals.items} isLoading={newArrivals.isLoading} type="movie" />

      <TmdbRow title="Favourite Characters" items={characters.items} isLoading={characters.isLoading} type="movie" />

      <TmdbRow title="Parent-Approved Picks" items={parentApproved.items} isLoading={parentApproved.isLoading} type="movie" />
    </>
  );
};

export default KidsRows;