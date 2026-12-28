import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import AdSlot from "@/components/ads/AdSlot";
import {
  useAnimeMovies,
  useAnimeTv,
  useAnimeTopRated,
  useAnimeByGenre,
} from "@/hooks/useTmdb";
import { GENRES } from "@/lib/tmdb";

const CATEGORIES = [
  { label: "Action anime", genre: GENRES.action },
  { label: "Romance anime", genre: GENRES.romance },
  { label: "Comedy anime", genre: GENRES.comedy },
  { label: "Fantasy anime", genre: GENRES.fantasy },
  { label: "Sci-Fi anime", genre: GENRES.scifi },
  { label: "Drama anime", genre: GENRES.drama },
  { label: "Family anime", genre: GENRES.family },
];

const CategoryRow = ({ label, genre }) => {
  const { data, isLoading } = useAnimeByGenre(genre);
  return <TmdbRow title={label} items={data} isLoading={isLoading} type="movie" />;
};

const AnimationPage = () => {
  const anime = useAnimeMovies();
  const animeTv = useAnimeTv();
  const top = useAnimeTopRated();

  return (
    <AppLayout>
      <SEO
        title="Anime – Cinider"
        description="Stream trending anime films and series, top rated anime and categories from action to romance on Cinider."
      />

      <div className="pt-2 pb-4">
        <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">Anime</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">Japanese animation, films and series</p>
      </div>

      <TmdbRow title="Trending anime" items={anime.data} isLoading={anime.isLoading} type="movie" />
      <TmdbRow title="Anime series" items={animeTv.data} isLoading={animeTv.isLoading} type="tv" />

      <AdSlot />

      <TmdbRow title="Top rated anime" items={top.data} isLoading={top.isLoading} type="movie" />

      <h2 className="mb-1 mt-6 text-[17px] font-bold tracking-tight text-foreground md:text-[22px]">
        Browse anime categories
      </h2>
      {CATEGORIES.map((category) => (
        <CategoryRow key={category.label} label={category.label} genre={category.genre} />
      ))}

      <AdSlot variant="native" />
    </AppLayout>
  );
};

export default AnimationPage;