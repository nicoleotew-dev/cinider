import AppLayout from "@/components/AppLayout";
import { isKidsMode } from "@/lib/profiles";
import SEO from "@/components/SEO";
import HeroBanner from "@/components/dulo/HeroBanner";
import HomeRows from "@/components/home/HomeRows";
import KidsRows from "@/components/home/KidsRows";
import AdSlot from "@/components/ads/AdSlot";
import NativeAdBanner from "@/components/ads/NativeAdBanner";
import { useTrendingMovies, useTrendingTv } from "@/hooks/useTmdb";

const HomePage = () => {
  const trendingMovies = useTrendingMovies();
  const trendingTv = useTrendingTv();
  const kids = isKidsMode();

  const heroItems = [
    ...(trendingMovies.data || []).slice(0, 4),
    ...(trendingTv.data || []).slice(0, 2),
  ];

  return (
    <AppLayout>
      <SEO
        title="Cinider – Stream Movies, TV & Live Channels"
        description="Stream trending movies, series, anime and live TV channels on Cinider. No subscription, no sign-up."
      />

      <HeroBanner items={heroItems} isLoading={trendingMovies.isLoading} />

      <AdSlot slot="home-top" />

      {kids ? <KidsRows /> : <HomeRows />}

      <NativeAdBanner slot="home-bottom" />
    </AppLayout>
  );
};

export default HomePage;