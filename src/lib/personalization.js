import { useEffect, useState } from "react";
import { PROFILES_EVENT, profileScopedKey } from "@/lib/profiles";

const SEARCH_KEY = "cinider:search-history";
const CONTINUE_KEY = "bb-continue-watching";
const WATCH_KEY = "continue_watching";

const read = (key) => {
  try {
    const raw = localStorage.getItem(profileScopedKey(key));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Remembers what the viewer searches for, so the home rows can adapt. */
export function recordSearch(term) {
  const q = (term || "").trim();
  if (q.length < 2) return;
  const list = read(SEARCH_KEY).filter((item) => String(item).toLowerCase() !== q.toLowerCase());
  list.unshift(q);
  try {
    localStorage.setItem(SEARCH_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* storage unavailable */
  }
}

export function getSearchHistory() {
  return read(SEARCH_KEY).filter((item) => typeof item === "string");
}

/** Watched titles, newest first, from both history stores. */
export function getWatchItems() {
  const items = [];

  read(CONTINUE_KEY).forEach((entry) => {
    if (!entry?.id) return;
    items.push({
      id: entry.id,
      type: entry.type || (entry.season ? "tv" : "movie"),
      title: entry.title || "",
    });
  });

  read(WATCH_KEY).forEach((entry) => {
    const video = entry?.video;
    if (!video?.id) return;
    items.push({ id: video.id, type: video.type || "movie", title: video.title || "" });
  });

  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.type}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Live view of what this viewer has watched and searched. */
export function usePersonalization() {
  const [state, setState] = useState({ watch: [], searches: [] });

  useEffect(() => {
    const sync = () => setState({ watch: getWatchItems(), searches: getSearchHistory() });
    sync();
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);
    window.addEventListener(PROFILES_EVENT, sync);
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROFILES_EVENT, sync);
    };
  }, []);

  return state;
}