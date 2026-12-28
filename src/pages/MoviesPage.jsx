import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import InfiniteCatalog from "@/components/catalog/InfiniteCatalog";
import ProviderTopBar from "@/components/catalog/ProviderTopBar";
import AdSlot from "@/components/ads/AdSlot";
import {
  useTrendingMovies,
  usePopularMovies,
  useTopRatedMovies,
} from "@/hooks/useTmdb";

const MoviesPage = () => {
  const trending = useTrendingMovies();
  const popular = usePopularMovies();
  const topRated = useTopRatedMovies();
  const [provider, setProvider] = useState(null);

  return (
    <AppLayout>
      <SEO
        title="Movies – Cinider"
        description="Browse trending, top-rated and popular movies across every genre. Stream full HD movies free on Cinider."
        jsonLd={{
          "@type": "CollectionPage",
          name: "Movies – Cinider",
          description: "Browse trending, top-rated and popular movies across every genre.",
          url: "https://cinider.lovable.app/movies",
        }}
      />

      <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
        <div>
          <h1 className="text-xl font-black tracking-tight text-foreground md:text-2xl">Movies</h1>
          <p className="text-[12px] text-muted-foreground">Endless films — swipe the bars, keep scrolling</p>
        </div>
      </div>

      <div className="mt-3">
        <ProviderTopBar value={provider} onChange={setProvider} />
      </div>

      {/* Three swipeable category bars */}
      <div className="mt-4">
        <TmdbRow title="Trending This Week" items={trending.data} isLoading={trending.isLoading} type="movie" />
        <TmdbRow title="Popular Right Now" items={popular.data} isLoading={popular.isLoading} type="movie" />
        <TmdbRow title="Top Rated of All Time" items={topRated.data} isLoading={topRated.isLoading} type="movie" ranked />
      </div>

      <AdSlot slot="movies" />

      <section className="mt-2">
        <h2 className="mb-3 text-[17px] font-bold tracking-tight text-foreground md:text-[22px]">
          {provider ? `${provider.name} movies` : "All movies"}
        </h2>
        <InfiniteCatalog key={provider?.id || "all"} kind="movie" providerId={provider?.watchId} />
      </section>
    </AppLayout>
  );
};

export default MoviesPage;