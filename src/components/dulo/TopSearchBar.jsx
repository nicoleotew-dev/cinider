import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Bookmark, Mic, Search, Smartphone } from "lucide-react";
import { openProfilePicker } from "@/components/ProfileGate";

/** dulo-style floating search bar with Library / alerts / profile on the right. */
const TopSearchBar = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    navigate(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-background via-background/95 to-background/0 px-3 pb-3 pt-3 md:px-6 md:pb-4 md:pt-4">
      <div className="flex items-center gap-3">
        <Link to="/home" className="text-[26px] font-black leading-none text-primary md:hidden">
          d<span className="text-primary/60">.</span>
        </Link>

        <form onSubmit={submit} className="relative mx-auto w-full max-w-[560px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search movies, shows and people"
            aria-label="Search"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.06] pl-11 pr-20 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary/60 focus:bg-white/[0.09]"
          />
          <span className="pointer-events-none absolute right-12 top-1/2 hidden h-5 w-5 -translate-y-1/2 place-items-center rounded border border-white/15 text-[10px] font-semibold text-muted-foreground sm:grid">
            /
          </span>
          <button
            type="button"
            onClick={() => navigate("/search")}
            aria-label="Voice search"
            className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
          >
            <Mic className="h-[16px] w-[16px]" />
          </button>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/library"
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-[13px] font-semibold text-foreground transition hover:bg-white/15 lg:inline-flex"
          >
            <Bookmark className="h-4 w-4" /> Library
          </Link>
          <Link
            to="/connect"
            aria-label="Connect remote"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-foreground transition hover:bg-white/15"
          >
            <Smartphone className="h-[18px] w-[18px]" />
          </Link>
          <button
            type="button"
            aria-label="Alerts"
            className="hidden h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-foreground transition hover:bg-white/15 sm:grid"
          >
            <Bell className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={openProfilePicker}
            aria-label="Profile"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-foreground transition hover:bg-white/15"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/25 text-[11px] font-bold text-primary">G</span>
          </button>
          <button
            type="button"
            onClick={openProfilePicker}
            className="hidden rounded-full bg-white px-5 py-2.5 text-[13px] font-bold text-black transition hover:bg-white/85 sm:block"
          >
            Sign in
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopSearchBar;