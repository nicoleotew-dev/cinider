import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { persistQueryClient } from "@tanstack/react-query-persist-client";
import TvExitDialog from "@/components/TvExitDialog";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { AuthProvider } from "@/lib/AuthContext";
import { useTvCommands } from "@/hooks/useTvCommands";

import OfflineBanner from "@/components/OfflineBanner";
import AppSplashScreen from "@/components/AppSplashScreen";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import StatsPage from "@/pages/StatsPage";
import RecapPage from "@/pages/RecapPage";
import AwardsPage from "@/pages/AwardsPage";
import ProfileGate from "@/components/ProfileGate";

import HomePage from "./pages/HomePage";
import MoviesPage from "./pages/MoviesPage";
import TVPage from "./pages/TVPage";
import GenrePage from "./pages/GenrePage";
import AnimationPage from "./pages/AnimationPage";
import DocumentaryPage from "./pages/DocumentaryPage";
import MovieDetailPage from "./pages/MovieDetailPage";
import TVDetailPage from "./pages/TVDetailPage";
import WatchPage from "./pages/WatchPage";
import SettingsPage from "./pages/SettingsPage";
import KidsShowsPage from "./pages/KidsShowsPage";
import ProvidersPage from "./pages/ProvidersPage";
import KidsTvPage from "./pages/KidsTvPage";
import ConnectPage from "./pages/ConnectPage";
import RemotePage from "./pages/RemotePage";
import SearchPage from "./pages/SearchPage";
import MyListPage from "./pages/MyListPage";
import LikedVideosPage from "./pages/LikedVideosPage";
import LibraryPage from "./pages/LibraryPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 30,
      gcTime: 1000 * 60 * 60 * 24 * 7, // keep cached metadata for 7 days (offline)
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
    },
  },
});

const persister = createSyncStoragePersister({
  storage: typeof window !== "undefined" ? window.localStorage : undefined,
  key: "cinider-query-cache",
  throttleTime: 1000,
});

const TvCommandRouter = () => {
  useTvCommands();
  return null;
};

// Persist/restore in the background so queries are never gated on cache restore
// (a stuck restore would leave every list empty).
if (typeof window !== "undefined") {
  try {
    window.localStorage.removeItem("cinider-query-cache"); // legacy cache from the proxy era
    persistQueryClient({
      queryClient,
      persister,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      buster: "tmdb-direct-v1",
    });
  } catch {
    /* storage unavailable — run without offline cache */
  }
}

const App = () => {
  const isNative = typeof window !== "undefined" && Capacitor.isNativePlatform();
  const Router = isNative ? HashRouter : BrowserRouter;
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppSplashScreen />
        <TvExitDialog />
        <OfflineBanner />
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Router basename={isNative ? undefined : import.meta.env.BASE_URL}>
            <TvCommandRouter />
            <ProfileGate />
            <RouteErrorBoundary>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/movies" element={<MoviesPage />} />
                <Route path="/tv" element={<TVPage />} />
                <Route path="/movie/:id" element={<MovieDetailPage />} />
                <Route path="/tv/:id" element={<TVDetailPage />} />
                <Route path="/watch/:type/:id" element={<WatchPage />} />
                <Route path="/watch/:type/:id/:season/:episode" element={<WatchPage />} />
                <Route path="/genre/:genre" element={<GenrePage />} />
                <Route path="/animation" element={<AnimationPage />} />
                <Route path="/documentary" element={<DocumentaryPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/my-list" element={<MyListPage />} />
                <Route path="/liked" element={<LikedVideosPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/kids" element={<KidsShowsPage />} />
                <Route path="/providers" element={<ProvidersPage />} />
                <Route path="/youtube-kids" element={<KidsTvPage />} />
                <Route path="/stats" element={<StatsPage />} />
                <Route path="/recap" element={<RecapPage />} />
                <Route path="/awards" element={<AwardsPage />} />
                <Route path="/connect" element={<ConnectPage />} />
                <Route path="/remote" element={<RemotePage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </RouteErrorBoundary>
          </Router>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;