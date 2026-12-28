import { useState, useEffect, useCallback } from "react";
import { PROFILES_EVENT, profileScopedKey } from "@/lib/profiles";

const STORAGE_KEY = "continue_watching";
const MAX_ENTRIES = 20;
const storageKey = () => profileScopedKey(STORAGE_KEY);

function getEntries() {
  try {
    return JSON.parse(localStorage.getItem(storageKey()) || "[]");
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(storageKey(), JSON.stringify(entries.slice(0, MAX_ENTRIES)));
}

export function trackWatch(video, progress) {
  const entries = getEntries();
  const filtered = entries.filter((e) => e.video.id !== video.id);
  // Don't add if fully watched (>95%)
  if (progress > 95) {
    saveEntries(filtered);
    return;
  }
  filtered.unshift({ video, progress, timestamp: Date.now() });
  saveEntries(filtered);
}

export function useContinueWatching() {
  const [entries, setEntries] = useState([]);

  const refresh = useCallback(() => {
    setEntries(getEntries());
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener("focus", handler);
    window.addEventListener("storage", handler);
    window.addEventListener(PROFILES_EVENT, handler);
    return () => {
      window.removeEventListener("focus", handler);
      window.removeEventListener("storage", handler);
      window.removeEventListener(PROFILES_EVENT, handler);
    };
  }, [refresh]);

  return entries;
}