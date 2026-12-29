import { profileScopedKey } from "@/lib/profiles";

// Watch history + resume points. Shares the key used by the Continue Watching row,
// scoped to the active profile so kids keep their own list.
const STORAGE_KEY = "bb-continue-watching";
const storageKey = () => profileScopedKey(STORAGE_KEY);

export function getHistory() {
  try {
    const raw = localStorage.getItem(storageKey());
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordHistory(entry) {
  try {
    const list = getHistory();
    const filtered = list.filter(
      (item) => !(item.id === entry.id && item.type === entry.type && item.season === entry.season && item.episode === entry.episode),
    );
    filtered.unshift({ ...entry, updatedAt: Date.now() });
    localStorage.setItem(storageKey(), JSON.stringify(filtered.slice(0, 24)));
    window.dispatchEvent(new Event("history-updated"));
  } catch {
    /* storage unavailable */
  }
}

/** Where to resume a title: the newest episode/timestamp recorded for it. */
export function getResume(id, type) {
  const match = getHistory().find((item) => String(item.id) === String(id) && item.type === type);
  return match || null;
}