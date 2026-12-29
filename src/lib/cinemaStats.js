import { readActivity } from "./activity";

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const isWatch = (e) => e.kind === "movie_watched" || e.kind === "episode_watched";

export function inMonth(events, year, month) {
  return events.filter((e) => {
    const d = new Date(e.at);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

export function inYear(events, year) {
  return events.filter((e) => new Date(e.at).getFullYear() === year);
}

/** Wrapped reports run January 1 → December 26. */
export function wrappedWindow(events, year) {
  return events.filter((e) => {
    const d = new Date(e.at);
    const inRange = d.getFullYear() === year && !(d.getMonth() === 11 && d.getDate() > 26);
    return inRange && isWatch(e);
  });
}

const uniqueTitles = (events) => {
  const map = new Map();
  events.forEach((e) => map.set(`${e.type}-${e.id}`, e));
  return [...map.values()];
};

export function summarize(events) {
  const watches = events.filter(isWatch);
  const movies = uniqueTitles(watches.filter((e) => e.type !== "tv"));
  const series = uniqueTitles(watches.filter((e) => e.type === "tv"));
  const episodes = watches.filter((e) => e.type === "tv").length;

  const genreCounts = {};
  watches.forEach((e) => (e.genres || []).forEach((g) => (genreCounts[g] = (genreCounts[g] || 0) + 1)));
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);

  const rated = watches.filter((e) => e.rating).sort((a, b) => b.rating - a.rating);

  const days = [...new Set(watches.map((e) => new Date(e.at).toDateString()))].sort(
    (a, b) => new Date(a) - new Date(b),
  );
  let streak = 0;
  let run = 0;
  days.forEach((day, index) => {
    if (index === 0) {
      run = 1;
    } else {
      const diff = Math.round((new Date(day) - new Date(days[index - 1])) / 86400000);
      run = diff === 1 ? run + 1 : 1;
    }
    streak = Math.max(streak, run);
  });

  const weekdayCounts = {};
  watches.forEach((e) => {
    const name = DAY_NAMES[new Date(e.at).getDay()];
    weekdayCounts[name] = (weekdayCounts[name] || 0) + 1;
  });
  const activeDay = Object.entries(weekdayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    movies: movies.length,
    episodes,
    series: series.length,
    titles: uniqueTitles(watches).length,
    topGenre: topGenres[0]?.[0] || null,
    topGenreCount: topGenres[0]?.[1] || 0,
    genreCounts,
    topGenres,
    highestRated: rated[0] || null,
    topMovie: movies.find((m) => m.id === rated.find((r) => r.type !== "tv")?.id) || movies[0] || null,
    topSeries: series[0] || null,
    streak,
    activeDay,
    daysWatched: days.length,
    discoveries: uniqueTitles(events).length,
    watchlistAdds: events.filter((e) => e.kind === "watchlist_add").length,
    favourites: events.filter((e) => e.kind === "favourite_add").length,
    ratings: events.filter((e) => e.kind === "rating").length,
    watches,
  };
}

/** Month-by-month activity for charts, oldest first. */
export function monthlyActivity(events, year) {
  return MONTH_NAMES.map((name, index) => ({
    month: name.slice(0, 3),
    watches: inMonth(events, year, index).filter(isWatch).length,
  }));
}

export function availableYears(events) {
  const years = new Set(events.map((e) => new Date(e.at).getFullYear()));
  const current = new Date().getFullYear();
  years.add(current);
  return [...years].sort((a, b) => b - a);
}

export function monthKey(year, month) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

export function recaps(events) {
  const groups = new Map();
  events.filter(isWatch).forEach((e) => {
    const d = new Date(e.at);
    const key = monthKey(d.getFullYear(), d.getMonth());
    if (!groups.has(key)) groups.set(key, { key, year: d.getFullYear(), month: d.getMonth(), events: [] });
    groups.get(key).events.push(e);
  });
  return [...groups.values()]
    .sort((a, b) => b.key.localeCompare(a.key))
    .map((group) => ({
      ...group,
      label: `${MONTH_NAMES[group.month]} ${group.year}`,
      stats: summarize(group.events),
    }));
}

export function previousMonthStats(events, year, month) {
  const prev = new Date(year, month - 1, 1);
  return summarize(inMonth(events, prev.getFullYear(), prev.getMonth()));
}

export function percentChange(current, previous) {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

/** Everything the 50 badges measure, computed once. */
function awardContext(events) {
  const stats = summarize(events);
  const watches = stats.watches || [];
  const perDay = {};
  watches.forEach((event) => {
    const key = new Date(event.at).toDateString();
    perDay[key] = (perDay[key] || 0) + 1;
  });
  const rated = watches.filter((event) => event.rating);
  const genre = (name) => stats.genreCounts[name] || 0;

  return {
    ...stats,
    maxPerDay: Math.max(0, ...Object.values(perDay)),
    nights: watches.filter((event) => {
      const hour = new Date(event.at).getHours();
      return hour >= 22 || hour < 4;
    }).length,
    weekends: watches.filter((event) => [0, 6].includes(new Date(event.at).getDay())).length,
    months: new Set(watches.map((event) => new Date(event.at).toISOString().slice(0, 7))).size,
    years: new Set(watches.map((event) => new Date(event.at).getFullYear())).size,
    genreCount: Object.keys(stats.genreCounts).length,
    genre,
    ratedCount: rated.length,
    avgRating: rated.length ? rated.reduce((total, event) => total + event.rating, 0) / rated.length : 0,
    acclaimed: rated.filter((event) => event.rating >= 8).length,
    monthly: recaps(events),
  };
}

const AWARDS = [
  // Easy
  { id: "first-film", name: "First Film", detail: "Watch your first film", icon: "🎬", tier: "easy", test: (c) => c.movies >= 1 },
  { id: "first-episode", name: "First Episode", detail: "Watch your first episode", icon: "📺", tier: "easy", test: (c) => c.episodes >= 1 },
  { id: "genre-starter", name: "Genre Starter", detail: "Watch one genre", icon: "🎭", tier: "easy", test: (c) => c.genreCount >= 1 },
  { id: "getting-started", name: "Getting Started", detail: "3 titles watched", icon: "🎟️", tier: "easy", test: (c) => c.titles >= 3 },
  { id: "five-down", name: "Five Down", detail: "5 titles watched", icon: "🍿", tier: "easy", test: (c) => c.titles >= 5 },
  { id: "first-favourite", name: "First Favourite", detail: "Favourite one title", icon: "❤️", tier: "easy", test: (c) => c.favourites >= 1 },
  { id: "first-save", name: "Saver", detail: "Add one title to your watchlist", icon: "🔖", tier: "easy", test: (c) => c.watchlistAdds >= 1 },
  { id: "first-rating", name: "First Rating", detail: "Rate one title", icon: "⭐", tier: "easy", test: (c) => c.ratings >= 1 },
  { id: "ten-titles", name: "Ten Titles", detail: "10 titles watched", icon: "🎞️", tier: "easy", test: (c) => c.titles >= 10 },
  { id: "back-again", name: "Back Again", detail: "Watch on 2 different days", icon: "📅", tier: "easy", test: (c) => c.daysWatched >= 2 },
  { id: "three-genres", name: "Three Genres", detail: "Explore 3 genres", icon: "🧩", tier: "easy", test: (c) => c.genreCount >= 3 },
  { id: "episode-five", name: "Episode Five", detail: "5 episodes watched", icon: "📼", tier: "easy", test: (c) => c.episodes >= 5 },
  { id: "movie-five", name: "Movie Five", detail: "5 films watched", icon: "🎥", tier: "easy", test: (c) => c.movies >= 5 },
  { id: "weekend-viewer", name: "Weekend Viewer", detail: "Watch on a weekend", icon: "🌤️", tier: "easy", test: (c) => c.weekends >= 1 },
  { id: "night-owl", name: "Night Owl", detail: "Watch after 10pm", icon: "🌃", tier: "easy", test: (c) => c.nights >= 1 },
  { id: "five-saved", name: "Five Saved", detail: "5 titles in your watchlist", icon: "🗂️", tier: "easy", test: (c) => c.watchlistAdds >= 5 },

  // Medium
  { id: "marathoner", name: "Movie Marathoner", detail: "10 films in a single month", icon: "🍿", tier: "medium", test: (c) => c.monthly.some((r) => r.stats.movies >= 10) },
  { id: "explorer", name: "Genre Explorer", detail: "5 different genres explored", icon: "🧭", tier: "medium", test: (c) => c.genreCount >= 5 },
  { id: "binger", name: "Series Enthusiast", detail: "20 episodes completed", icon: "📺", tier: "medium", test: (c) => c.episodes >= 20 },
  { id: "horror", name: "Horror Fan", detail: "5 horror titles watched", icon: "👻", tier: "medium", test: (c) => c.genre("Horror") >= 5 },
  { id: "weekend", name: "Weekend Cinephile", detail: "Watched on 8 different days", icon: "🌙", tier: "medium", test: (c) => c.daysWatched >= 8 },
  { id: "collector", name: "Movie Collector", detail: "25 titles in your history", icon: "🎬", tier: "medium", test: (c) => c.titles >= 25 },
  { id: "critic", name: "The Critic", detail: "Rate 5 titles", icon: "⭐", tier: "medium", test: (c) => c.ratings >= 5 },
  { id: "curator", name: "The Curator", detail: "10 titles in your watchlist", icon: "🔖", tier: "medium", test: (c) => c.watchlistAdds >= 10 },
  { id: "action", name: "Action Addict", detail: "5 action titles watched", icon: "💥", tier: "medium", test: (c) => c.genre("Action") >= 5 },
  { id: "comedy", name: "Comedy Club", detail: "5 comedies watched", icon: "😂", tier: "medium", test: (c) => c.genre("Comedy") >= 5 },
  { id: "scifi", name: "Sci-Fi Voyager", detail: "5 sci-fi titles watched", icon: "🚀", tier: "medium", test: (c) => c.genre("Science Fiction") >= 5 },
  { id: "animation", name: "Animation Fan", detail: "5 animated titles watched", icon: "🎨", tier: "medium", test: (c) => c.genre("Animation") >= 5 },
  { id: "streak-three", name: "Three-Day Streak", detail: "Watch 3 days in a row", icon: "🔥", tier: "medium", test: (c) => c.streak >= 3 },
  { id: "fifty-titles", name: "Fifty Titles", detail: "50 titles watched", icon: "🏅", tier: "medium", test: (c) => c.titles >= 50 },
  { id: "episode-century", name: "Episode Century", detail: "100 episodes watched", icon: "📚", tier: "medium", test: (c) => c.episodes >= 100 },
  { id: "regular-viewer", name: "Regular Viewer", detail: "Watch in 3 different months", icon: "🗓️", tier: "medium", test: (c) => c.months >= 3 },
  { id: "binge-day", name: "Binge Day", detail: "5 titles in one day", icon: "🎯", tier: "medium", test: (c) => c.maxPerDay >= 5 },
  { id: "heart-collector", name: "Heart Collector", detail: "10 favourites", icon: "💖", tier: "medium", test: (c) => c.favourites >= 10 },

  // Hard
  { id: "hundred-club", name: "Hundred Club", detail: "100 titles watched", icon: "🥈", tier: "hard", test: (c) => c.titles >= 100 },
  { id: "two-hundred", name: "Two Hundred", detail: "200 titles watched", icon: "🥇", tier: "hard", test: (c) => c.titles >= 200 },
  { id: "five-hundred", name: "Five Hundred Club", detail: "500 titles watched", icon: "🎖️", tier: "hard", test: (c) => c.titles >= 500 },
  { id: "legend", name: "Cinider Legend", detail: "1000 titles watched", icon: "🏆", tier: "hard", test: (c) => c.titles >= 1000 },
  { id: "streak-seven", name: "Week Streak", detail: "Watch 7 days in a row", icon: "🔥", tier: "hard", test: (c) => c.streak >= 7 },
  { id: "streak-thirty", name: "Month Streak", detail: "Watch 30 days in a row", icon: "📆", tier: "hard", test: (c) => c.streak >= 30 },
  { id: "episode-500", name: "Episode 500", detail: "500 episodes watched", icon: "📼", tier: "hard", test: (c) => c.episodes >= 500 },
  { id: "midnight-society", name: "Midnight Society", detail: "50 late-night watches", icon: "🌌", tier: "hard", test: (c) => c.nights >= 50 },
  { id: "weekend-regular", name: "Weekend Regular", detail: "50 weekend watches", icon: "🌗", tier: "hard", test: (c) => c.weekends >= 50 },
  { id: "every-genre", name: "Every Genre", detail: "12 different genres", icon: "🌈", tier: "hard", test: (c) => c.genreCount >= 12 },
  { id: "full-year", name: "A Full Year", detail: "Watch in 12 different months", icon: "🗓️", tier: "hard", test: (c) => c.months >= 12 },
  { id: "two-years", name: "Two Years In", detail: "Watch across 2 years", icon: "⏳", tier: "hard", test: (c) => c.years >= 2 },
  { id: "master-critic", name: "Master Critic", detail: "Rate 20 titles", icon: "🌟", tier: "hard", test: (c) => c.ratings >= 20 },
  { id: "acclaimed-taste", name: "Acclaimed Taste", detail: "Rate 10 titles 8 or higher", icon: "🏵️", tier: "hard", test: (c) => c.acclaimed >= 10 },
  { id: "ten-in-a-day", name: "Ten in a Day", detail: "10 titles in one day", icon: "💫", tier: "hard", test: (c) => c.maxPerDay >= 10 },
  { id: "cinephile-grade", name: "Cinephile Grade", detail: "Average rating of 8+ across 10 ratings", icon: "🎓", tier: "hard", test: (c) => c.ratedCount >= 10 && c.avgRating >= 8 },
];

export const AWARD_TIERS = ["easy", "medium", "hard"];

export function earnedAwards(events) {
  const context = awardContext(events);
  return AWARDS.map((award) => ({ ...award, earned: award.test(context) }));
}

export function personality(stats) {
  const top = stats.topGenre;
  if (stats.episodes > stats.movies * 2 && stats.episodes >= 5) return "The Series Binger";
  if (top === "Horror") return "The Horror Enthusiast";
  if (top === "Action") return "The Action Addict";
  if (Object.keys(stats.genreCounts).length >= 6) return "The Genre Explorer";
  if (stats.daysWatched >= 8) return "The Weekend Cinephile";
  if (stats.titles >= 20) return "The Movie Collector";
  return "The Curious Viewer";
}

export function allActivity() {
  return readActivity();
}