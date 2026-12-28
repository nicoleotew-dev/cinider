import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { useMyList } from "@/hooks/useMyList";
import { getHistory } from "@/lib/history";

const DAY = 24 * 60 * 60 * 1000;
const SESSION_KEY = "cinider:watchlist-reminder:shown";

/** On open: a small nudge for titles saved to the list days ago and never played. */
export default function WatchlistReminder() {
  const list = useMyList();
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      /* storage unavailable */
    }
    const seen = new Set(getHistory().map((entry) => `${entry.type}-${entry.id}`));
    const stale = list
      .filter((item) => {
        const type = item.type || item.media_type || "movie";
        const added = Number(item.addedAt || 0);
        return added > 0 && Date.now() - added > 3 * DAY && !seen.has(`${type}-${item.id}`);
      })
      .slice(0, 2);
    if (!stale.length) return;
    setItems(stale);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  }, [list]);

  if (!items.length) return null;

  return (
    <div className="fixed bottom-24 right-4 z-[85] w-[290px] rounded-2xl border border-border bg-card p-3 shadow-2xl md:bottom-6">
      <div className="mb-2 flex items-start gap-2">
        <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-bold text-foreground">Still on your list</p>
          <p className="text-[11px] text-muted-foreground">You haven't watched {items.length > 1 ? "these yet" : "this yet"}.</p>
        </div>
        <button
          onClick={() => setItems([])}
          aria-label="Dismiss reminder"
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        {items.map((item) => {
          const type = item.type || item.media_type || "movie";
          return (
            <Link
              key={`${type}-${item.id}`}
              to={`/${type === "tv" ? "tv" : "movie"}/${item.id}`}
              onClick={() => setItems([])}
              className="truncate rounded-lg bg-foreground/[0.06] px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground outline-none transition hover:bg-foreground/[0.12] focus-visible:ring-2 focus-visible:ring-primary"
            >
              {item.title || item.name || "Untitled"}
            </Link>
          );
        })}
      </div>
    </div>
  );
}