import { useState, useEffect, useCallback } from "react";
import { tmdb } from "@/lib/tmdb";

const STORAGE_KEY = "my_list";

// Everything needed to draw a saved title later, so the watchlist never shows a
// blank card after a reload.
const FIELDS = [
  "id", "title", "name", "original_title", "original_name", "overview", "tagline",
  "poster_path", "backdrop_path", "vote_average", "vote_count", "popularity",
  "release_date", "first_air_date", "runtime", "episode_run_time", "status",
  "number_of_seasons", "number_of_episodes", "genres", "production_companies",
  "spoken_languages", "media_type", "type", "thumbnail", "views", "addedAt",
];

const pick = (source) => {
  const out = {};
  FIELDS.forEach((field) => {
    if (source?.[field] !== undefined) out[field] = source[field];
  });
  return out;
};

const compact = (source) =>
  Object.fromEntries(
    Object.entries(pick(source)).filter(([, value]) => value !== null && value !== "" && value !== undefined),
  );

function getList() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("mylist-updated"));
  } catch {
    /* storage unavailable */
  }
}

/** Fills in the missing metadata from TMDB so a saved title is always complete. */
async function enrich(entry) {
  try {
    const path = entry.type === "tv" ? "tv" : "movie";
    const full = await tmdb(`/${path}/${entry.id}`);
    if (!full?.id) return;
    const list = getList();
    const index = list.findIndex((item) => String(item.id) === String(entry.id));
    if (index === -1) return;
    list[index] = { ...compact(full), ...compact(list[index]), type: entry.type, media_type: entry.media_type };
    write(list);
  } catch {
    /* offline — the saved copy stays as it is */
  }
}

export function toggleMyList(video) {
  const list = getList();
  const exists = list.some((v) => String(v.id) === String(video.id));
  if (exists) {
    write(list.filter((v) => String(v.id) !== String(video.id)));
    return false; // removed
  }
  const type = video.media_type || video.type || (video.first_air_date ? "tv" : "movie");
  const entry = { ...compact(video), id: video.id, media_type: type, type, addedAt: Date.now() };
  write([entry, ...list]);
  enrich(entry);
  return true; // added
}

export function isInMyList(videoId) {
  return getList().some((v) => String(v.id) === String(videoId));
}

export function useMyList() {
  const [list, setList] = useState(getList);

  const refresh = useCallback(() => setList(getList()), []);

  useEffect(() => {
    window.addEventListener("mylist-updated", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("mylist-updated", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  return list;
}