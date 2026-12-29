import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import SideRail from "./dulo/SideRail";
import BottomNav from "./BottomNav";
import TvRemote from "./tv/TvRemote";
import SmartlinkPopup from "./SmartlinkPopup";
import WatchlistReminder from "./WatchlistReminder";
import TvCursor from "./tv/TvCursor";
import NativeAdBanner from "@/components/ads/NativeAdBanner";
import { installPlayFullscreen } from "@/lib/fullscreen";

/** Cinider shell: collapsible icon rail + content column. */
const AppLayout = ({ children, hideNav }) => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => installPlayFullscreen(), []);

  useEffect(() => {
    if (navigationType === "POP") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, navigationType]);

  if (hideNav) return <>{children}</>;

  return (
    <div className="min-h-screen bg-app">
      <SideRail />
      <div className="md:pl-[var(--rail-w)]">
        <main className="mx-auto w-full max-w-[1700px] px-3 pb-24 pt-4 md:px-6 md:pb-10">
          {children}
          <NativeAdBanner count={4} />
        </main>
      </div>
      <BottomNav />
      <TvRemote />
      <TvCursor />
      <SmartlinkPopup />
      <WatchlistReminder />
    </div>
  );
};

export default AppLayout;