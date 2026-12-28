import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import InfiniteCatalog from "@/components/catalog/InfiniteCatalog";
import ProviderTopBar from "@/components/catalog/ProviderTopBar";
import AdSlot from "@/components/ads/AdSlot";
import {
  useTrendingTv,
  usePopularTv,
  useTopRatedTv,
} from "@/hooks/useTmdb";

const TVPage = () => {
  const trending = useTrendingTv();
  const popular = usePopularTv();
  const topRated = useTopRatedTv();
  const [provider, setProvider] = useState(null);

  return (
    <AppLayout>
      <SEO
        title="TV Shows – Cinider"
        description="Stream trending TV series, popular shows and top-rated dramas from around the world on Cinider."
        jsonLd={{
          "@type": "CollectionPage",
          name: "TV Shows – Cinider",
          description: "Stream trending TV series, popular shows and top-rated dramas from around the world.",
          url: "https://cinider.lovable.app/tv",
        }}
      />

      <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
        <div>
          <h1 className="text-xl font-black tracking-tight text-foreground md:text-2xl">TV Shows</h1>
          <p className="text-[12px] text-muted-foreground">Endless series — swipe the bars, keep scrolling</p>
        </div>
      </div>

      <div className="mt-3">
        <ProviderTopBar value={provider} onChange={setProvider} />
      </div>

      {/* Three swipeable category bars */}
      <div className="mt-4">
        <TmdbRow title="Trending This Week" items={trending.data} isLoading={trending.isLoading} type="tv" />
        <TmdbRow title="Popular Series" items={popular.data} isLoading={popular.isLoading} type="tv" />
        <TmdbRow title="Top Rated" items={topRated.data} isLoading={topRated.isLoading} type="tv" ranked />
      </div>

      <AdSlot slot="tv" />

      <section className="mt-2">
        <h2 className="mb-3 text-[17px] font-bold tracking-tight text-foreground md:text-[22px]">
          {provider ? `${provider.name} series` : "All series"}
        </h2>
        <InfiniteCatalog key={provider?.id || "all"} kind="tv" providerId={provider?.watchId} />
      </section>
    </AppLayout>
  );
};

export default TVPage;