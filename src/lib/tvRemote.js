// TV remote: volume, colour theme and open event, shared by the remote panel
// and the pages it controls.

export const REMOTE_OPEN_EVENT = "cinider:remote:open";

export function openTvRemote() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(REMOTE_OPEN_EVENT));
}

const VOL_KEY = "cinider:tv:volume";
const MUTE_KEY = "cinider:tv:muted";
const THEME_KEY = "cinider:tv:theme";

const store = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* storage unavailable */
    }
  },
};

export function getVolume() {
  const raw = Number(store.get(VOL_KEY));
  return Number.isFinite(raw) && raw > 0 ? Math.min(raw, 1) : 0.8;
}

export function getMuted() {
  return store.get(MUTE_KEY) === "true";
}

/** Push the stored volume/mute onto any media element on the page. */
export function applyVolume() {
  if (typeof document === "undefined") return;
  const volume = getVolume();
  const muted = getMuted();
  document.querySelectorAll("video,audio").forEach((el) => {
    el.volume = volume;
    el.muted = muted;
  });
}

export function setVolume(value) {
  const next = Math.min(1, Math.max(0, Number(value) || 0));
  store.set(VOL_KEY, String(next));
  if (next > 0) store.set(MUTE_KEY, "false");
  applyVolume();
  return next;
}

export function setMuted(muted) {
  store.set(MUTE_KEY, String(!!muted));
  applyVolume();
  return !!muted;
}

export const THEMES = [
  { id: "cinider", name: "Cinider red", primary: "339 82% 48%", accent: "28 91% 54%", ring: "339 82% 48%" },
];

export function getTheme() {
  return store.get(THEME_KEY) || THEMES[0].id;
}

export function applyTheme(id) {
  if (typeof document === "undefined") return;
  const theme = THEMES.find((t) => t.id === id) || THEMES[0];
  const root = document.documentElement;
  if (theme.id === THEMES[0].id) {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--accent");
    root.style.removeProperty("--ring");
    return;
  }
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--ring", theme.ring);
}

export function setTheme(id) {
  store.set(THEME_KEY, id);
  applyTheme(id);
  return id;
}

export function cycleTheme() {
  const current = getTheme();
  const index = THEMES.findIndex((t) => t.id === current);
  const next = THEMES[(index + 1) % THEMES.length];
  setTheme(next.id);
  return next;
}