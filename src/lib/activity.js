import { useEffect, useState } from "react";
import { PROFILES_EVENT, profileScopedKey } from "@/lib/profiles";

// Viewing activity is the single source of truth for Your Cinema
// (stats, recaps, awards and Wrapped). Events are timestamped so past
// months and years keep reporting the same numbers.
const KEY = "cinider:activity:v1";
const EVT = "cinider:activity";

const dayKey = (ts) => new Date(ts).toISOString().slice(0, 10);
// Each profile keeps its own activity, so a kids profile has its own stats.
const storageKey = () => profileScopedKey(KEY);

export function readActivity() {
  try {
    const raw = localStorage.getItem(storageKey());
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(list.slice(0, 4000)));
    window.dispatchEvent(new Event(EVT));
  } catch {
    /* storage unavailable */
  }
}

const genreNames = (item) => (item?.genres || []).map((g) => (typeof g === "string" ? g : g.name)).filter(Boolean);

function baseEvent(kind, item, type, extra = {}) {
  return {
    kind,
    id: item.id,
    type: type || item.media_type || (item.first_air_date ? "tv" : "movie"),
    title: item.title || item.name || "",
    poster_path: item.poster_path || null,
    genres: genreNames(item),
    rating: item.vote_average ? Number(Number(item.vote_average).toFixed(1)) : null,
    at: Date.now(),
    ...extra,
  };
}

/** Record one activity event. A title counts once per day, never twice. */
export function recordActivity(event) {
  const entry = { ...event, at: event.at || Date.now() };
  const list = readActivity();
  const duplicate = list.some(
    (e) =>
      e.kind === entry.kind &&
      String(e.id) === String(entry.id) &&
      e.type === entry.type &&
      dayKey(e.at) === dayKey(entry.at),
  );
  if (duplicate) return false;
  save([entry, ...list]);
  return true;
}

export function markWatched(item, type, extra = {}) {
  const mediaType = type || item.media_type || (item.first_air_date ? "tv" : "movie");
  const kind = mediaType === "tv" ? "episode_watched" : "movie_watched";
  return recordActivity(baseEvent(kind, item, mediaType, extra));
}

export function isWatched(id, type) {
  return readActivity().some(
    (e) =>
      String(e.id) === String(id) &&
      (e.kind === "movie_watched" || e.kind === "episode_watched") &&
      (!type || e.type === type),
  );
}

export function isFavourited(id) {
  return readActivity().some((e) => e.kind === "favourite_add" && String(e.id) === String(id));
}

export function toggleFavourite(item, type) {
  const list = readActivity();
  const has = list.some((e) => e.kind === "favourite_add" && String(e.id) === String(item.id));
  if (has) {
    save(list.filter((e) => !(e.kind === "favourite_add" && String(e.id) === String(item.id))));
    return false;
  }
  save([baseEvent("favourite_add", item, type), ...list]);
  return true;
}

export function recordWatchlistAdd(item, type) {
  return recordActivity(baseEvent("watchlist_add", item, type));
}

export function recordRating(item, type, rating) {
  return recordActivity(baseEvent("rating", item, type, { rating }));
}

export function clearActivity() {
  save([]);
}

export function useActivity() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const refresh = () => setEvents(readActivity());
    refresh();
    window.addEventListener(EVT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener(PROFILES_EVENT, refresh);
    return () => {
      window.removeEventListener(EVT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener(PROFILES_EVENT, refresh);
    };
  }, []);

  return events;
}