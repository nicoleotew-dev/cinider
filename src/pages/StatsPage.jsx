import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { useActivity } from "@/lib/activity";
import {
  MONTH_NAMES,
  inMonth,
  inYear,
  monthlyActivity,
  percentChange,
  previousMonthStats,
  summarize,
} from "@/lib/cinemaStats";

const Kpi = ({ label, value, hint }) => (
  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
    <p className="mt-1 text-2xl font-black leading-none text-foreground">{value}</p>
    {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
  </div>
);

const Change = ({ value }) => (
  <span className={`text-[11px] font-bold ${value >= 0 ? "text-emerald-400" : "text-primary"}`}>
    {value >= 0 ? "▲" : "▼"} {Math.abs(value)}%
  </span>
);

export default function StatsPage() {
  const events = useActivity();
  const now = new Date();
  const [view, setView] = useState("month");

  const year = now.getFullYear();
  const month = now.getMonth();

  const stats = useMemo(
    () => (view === "month" ? summarize(inMonth(events, year, month)) : summarize(inYear(events, year))),
    [events, view, year, month],
  );
  const previous = useMemo(
    () => (view === "month" ? previousMonthStats(events, year, month) : summarize(inYear(events, year - 1))),
    [events, view, year, month],
  );
  const chart = useMemo(() => monthlyActivity(events, year), [events, year]);

  const calendar = useMemo(() => {
    return Array.from({ length: 30 }).map((_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (29 - index));
      const count = events.filter((e) => new Date(e.at).toDateString() === day.toDateString()).length;
      return { key: day.toISOString().slice(0, 10), day: day.getDate(), count };
    });
  }, [events]);

  const genres = stats.topGenres.slice(0, 6);
  const maxGenre = genres[0]?.[1] || 1;

  return (
    <AppLayout>
      <SEO title="My Stats — Cinider" description="Your personal viewing statistics on Cinider." />

      <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Your Cinema</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-foreground md:text-5xl">My Stats</h1>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {view === "month" ? `${MONTH_NAMES[month]} ${year}` : `${year}`} · calculated from your own viewing
          </p>
        </div>
        <div className="flex rounded-full bg-white/[0.06] p-1">
          {["month", "year"].map((option) => (
            <button
              key={option}
              onClick={() => setView(option)}
              className={`rounded-full px-4 py-1.5 text-[12px] font-bold capitalize transition ${
                view === option ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {events.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/5 bg-white/[0.03] p-8 text-center">
          <p className="text-lg font-bold text-foreground">Nothing tracked yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            Watch something or mark a title as watched and your statistics appear here.
          </p>
          <Link to="/movies" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-[13px] font-bold text-primary-foreground">
            Browse movies
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            <Kpi label="Movies watched" value={stats.movies} hint={<Change value={percentChange(stats.movies, previous.movies)} />} />
            <Kpi label="Episodes watched" value={stats.episodes} hint={<Change value={percentChange(stats.episodes, previous.episodes)} />} />
            <Kpi label="Titles discovered" value={stats.titles} hint={`${stats.watchlistAdds} in watchlist`} />
            <Kpi label="Longest streak" value={`${stats.streak}d`} hint={`${stats.daysWatched} active days`} />
            <Kpi label="Top genre" value={stats.topGenre || "—"} hint={stats.topGenre ? `${stats.topGenreCount} titles` : "Not enough data"} />
            <Kpi label="Highest rated" value={stats.highestRated ? stats.highestRated.rating : "—"} hint={stats.highestRated?.title || "Rate something"} />
            <Kpi label="Favourite series" value={stats.topSeries?.title || "—"} hint={`${stats.series} series watched`} />
            <Kpi label="Most active day" value={stats.activeDay || "—"} hint={`${stats.favourites} favourites`} />
          </div>

          <section className="mt-6 rounded-2xl border border-white/5 bg-white/[0.03] p-4">
            <h2 className="mb-3 text-sm font-bold text-foreground">Monthly activity · {year}</h2>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#8b8b93", fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.05)" }}
                    contentStyle={{ background: "#141014", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                  />
                  <Bar dataKey="watches" radius={[6, 6, 0, 0]}>
                    {chart.map((entry, index) => (
                      <Cell key={entry.month} fill={index === month ? "hsl(var(--primary))" : "rgba(255,255,255,0.18)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Genre distribution</h2>
              {genres.length === 0 && <p className="text-[12px] text-muted-foreground">Genres appear once you watch titles.</p>}
              <div className="space-y-2">
                {genres.map(([name, count]) => (
                  <div key={name}>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="font-semibold text-foreground/90">{name}</span>
                      <span className="text-muted-foreground">{count}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((count / maxGenre) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Last 30 days</h2>
              <div className="grid grid-cols-10 gap-1.5">
                {calendar.map((day) => (
                  <div
                    key={day.key}
                    title={`${day.key}: ${day.count} activity`}
                    className={`aspect-square rounded-[4px] ${
                      day.count === 0 ? "bg-white/[0.06]" : day.count < 2 ? "bg-primary/40" : "bg-primary"
                    }`}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/recap" className="rounded-full bg-white/10 px-4 py-2 text-[12px] font-semibold text-foreground hover:bg-white/20">Monthly recap</Link>
            <Link to="/awards" className="rounded-full bg-white/10 px-4 py-2 text-[12px] font-semibold text-foreground hover:bg-white/20">My awards</Link>
          </div>
        </>
      )}
    </AppLayout>
  );
}