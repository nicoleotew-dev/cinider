import { Link, useLocation } from "react-router-dom";
import { X, Menu, Home, Film, Tv, Clapperboard, Palette, Camera, Radio, Mic2, Bookmark, Heart, Settings, Shield, Library, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { openTvRemote } from "@/lib/tvRemote";
import { BRAND_LOGO_SRC } from "@/lib/brand";

const primaryNav = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/tv", label: "TV Shows", icon: Tv },
  { to: "/anime", label: "Anime", icon: Clapperboard },
  { to: "/animation", label: "Animation", icon: Palette },
  { to: "/documentary", label: "Documentary", icon: Camera },
  { to: "/podcasts", label: "Podcasts", icon: Mic2 },
];

const drawerExtras = [
  { to: "/library", label: "Library", icon: Library },
  { to: "/my-list", label: "Watchlist", icon: Bookmark },
  { to: "/liked", label: "Liked", icon: Heart },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/privacy", label: "Privacy", icon: Shield },
];

/** Compact mobile top bar. TV-style: no search field, no theme switch, no profile. */
const TopBar = () => {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-border/50 bg-background/95 backdrop-blur-md md:hidden">
        <div className="mx-auto flex h-12 max-w-[1600px] items-center gap-2 px-2">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-md text-foreground/80 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>

          <Link to="/home" className="flex items-center gap-2 flex-shrink-0">
            <img
              src={BRAND_LOGO_SRC}
              alt="Cinider"
              className="h-8 w-8 object-contain"
            />
            <span className="flex flex-col leading-none">
              <span className="text-[17px] font-extrabold tracking-tight text-foreground">
                Cin<span className="text-primary">ider</span>
              </span>
              <span className="mt-0.5 text-[9px] text-muted-foreground">box of movies &amp; shows</span>
            </span>
          </Link>

          <div className="flex-1" />

          <button
            onClick={openTvRemote}
            aria-label="Connect phone remote"
            className="grid h-8 w-8 place-items-center rounded-full bg-secondary/70 text-foreground/80 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed bottom-0 left-0 top-0 z-[70] flex w-[82%] max-w-[300px] flex-col bg-card shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <Link to="/home" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
                <img src={BRAND_LOGO_SRC} alt="" className="h-8 w-8" />
                <span className="text-base font-extrabold text-gradient-bb">Cinider</span>
              </Link>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="grid min-h-[40px] min-w-[40px] place-items-center rounded-lg hover:bg-secondary"
              >
                <X className="h-5 w-5 text-foreground" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2.5">
              {primaryNav.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                      active ? "bg-primary/15 text-primary" : "text-foreground/80 hover:bg-secondary"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {label}
                  </Link>
                );
              })}
              <div className="my-2 h-px bg-border" />
              <button
                onClick={() => { setDrawerOpen(false); openTvRemote(); }}
                className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-primary hover:bg-primary/10"
              >
                <Smartphone className="h-[18px] w-[18px]" /> Phone remote
              </button>
              {drawerExtras.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-foreground/80 hover:bg-secondary"
                >
                  <Icon className="h-[18px] w-[18px]" /> {label}
                </Link>
              ))}
            </nav>
          </aside>
        </>
      )}
    </>
  );
};

export default TopBar;