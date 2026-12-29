import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { useActivity } from "@/lib/activity";
import { img } from "@/lib/tmdb";
import { recaps, percentChange } from "@/lib/cinemaStats";

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
    <p className="mt-1 text-xl font-black leading-tight text-foreground">{value}</p>
  </div>
);

export default function RecapPage() {
  const events = useActivity();
  const list = recaps(events);
  const [index, setIndex] = useState(0);

  const recap = list[index];
  const older = list[index + 1];
  const stats = recap?.stats;

  return (
    <AppLayout>
      <SEO title="Monthly Recap — Cinider" description="A month-by-month recap of everything you watched on Cinider." />

      <div className="pt-1">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Your Cinema</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-foreground md:text-5xl">Monthly Recap</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">Each month is kept exactly as it was watched.</p>
      </div>

      {!recap ? (
        <div className="mt-8 rounded-2xl border border-white/5 bg-white/[0.03] p-8 text-center">
          <p className="text-lg font-bold text-foreground">No recaps yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            Finish a film or an episode and your first monthly recap is created.
          </p>
          <Link to="/movies" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-[13px] font-bold text-primary-foreground">Browse movies</Link>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-2">
            <button
              onClick={() => setIndex((i) => Math.min(i + 1, list.length - 1))}
              disabled={index >= list.length - 1}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-foreground disabled:opacity-30"
              aria-label="Older month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="text-xl font-black text-foreground">{recap.label}</h2>
            <button
              onClick={() => setIndex((i) => Math.max(i - 1, 0))}
              disabled={index === 0}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-foreground disabled:opacity-30"
              aria-label="Newer month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[1.2fr_1fr]">
            <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-primary/25 via-black/40 to-black p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">You watched</p>
              <p className="mt-1 text-5xl font-black text-white">{stats.movies + stats.episodes}</p>
              <p className="text-sm font-semibold text-white/80">titles in {recap.label}</p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Stat label="Movies" value={stats.movies} />
                <Stat label="Episodes" value={stats.episodes} />
                <Stat label="Top genre" value={stats.topGenre || "—"} />
                <Stat label="Most active day" value={stats.activeDay || "—"} />
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: "Favourite movie", item: stats.topMovie },
                { label: "Favourite series", item: stats.topSeries },
              ].map(({ label, item }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3">
                  {item?.poster_path ? (
                    <img src={img(item.poster_path, "w185")} alt="" className="h-16 w-11 rounded-lg object-cover" />
                  ) : (
                    <div className="grid h-16 w-11 place-items-center rounded-lg bg-white/5 text-[10px] text-muted-foreground">—</div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                    <p className="truncate text-[13px] font-bold text-foreground">{item?.title || "Not enough data"}</p>
                  </div>
                </div>
              ))}

              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Compared with previous month</p>
                <div className="mt-1 flex flex-wrap gap-4 text-[12px] font-semibold">
                  <span className="text-foreground">Movies <span className={percentChange(stats.movies, older?.stats.movies || 0) >= 0 ? "text-emerald-400" : "text-primary"}>{percentChange(stats.movies, older?.stats.movies || 0)}%</span></span>
                  <span className="text-foreground">Episodes <span className={percentChange(stats.episodes, older?.stats.episodes || 0) >= 0 ? "text-emerald-400" : "text-primary"}>{percentChange(stats.episodes, older?.stats.episodes || 0)}%</span></span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Stat label="New discoveries" value={stats.discoveries} />
                <Stat label="Watchlist growth" value={stats.watchlistAdds} />
                <Stat label="Highest rated" value={stats.highestRated?.title || "—"} />
                <Stat label="Active days" value={stats.daysWatched} />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {list.map((item, i) => (
              <button
                key={item.key}
                onClick={() => setIndex(i)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  i === index ? "bg-primary text-primary-foreground" : "bg-white/10 text-foreground/70 hover:bg-white/20"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </AppLayout>
  );
}