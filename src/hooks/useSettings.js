import { useState, useEffect, useCallback } from "react";
import { applyLanguage } from "@/lib/i18n";

const DEFAULTS = {
  autoplay: true,
  notifications: true,
  darkMode: true,
  backgroundPlay: false,
  subtitles: true,
  dataSaver: false,
  pipMode: true,
  screenLock: true,
  history: true,
  parentalControl: false,
  autoSkipIntro: true,
  videoQuality: "Auto",
  language: "English",
  playbackSpeed: "1x",
  fontFamily: "Sora",
  fontColor: "Default",
  accentColor: "Cinider red",
  recommendations: true,
  reduceMotion: false,
};

const KEY = "app_settings";
const EVT = "app-settings-updated";

export const FONT_OPTIONS = [
  { id: "Sora", label: "Sora", stack: "'Sora', 'Manrope', system-ui, sans-serif" },
  { id: "Manrope", label: "Manrope", stack: "'Manrope', system-ui, sans-serif" },
  { id: "System", label: "System", stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: "Serif", label: "Serif", stack: "Georgia, 'Times New Roman', serif" },
  { id: "Mono", label: "Mono", stack: "ui-monospace, Menlo, Consolas, monospace" },
];

export const FONT_COLORS = [
  { id: "Default", label: "Default" },
  { id: "Warm white", label: "Warm white", value: "30 45% 96%" },
  { id: "Soft grey", label: "Soft grey", value: "240 6% 80%" },
  { id: "Cream", label: "Cream", value: "45 60% 90%" },
  { id: "Amber", label: "Amber", value: "38 92% 64%" },
  { id: "Mint", label: "Mint", value: "152 55% 72%" },
  { id: "Ink", label: "Ink", value: "240 10% 14%" },
];

export const ACCENT_COLORS = [
  { id: "Cinider red", label: "Cinider red", primary: "339 82% 48%", accent: "28 91% 54%" },
  { id: "Orange", label: "Orange", primary: "24 92% 54%", accent: "38 92% 58%" },
  { id: "Violet", label: "Violet", primary: "268 72% 58%", accent: "292 72% 62%" },
  { id: "Teal", label: "Teal", primary: "174 68% 42%", accent: "190 70% 50%" },
  { id: "Blue", label: "Blue", primary: "216 84% 54%", accent: "200 88% 56%" },
  { id: "Gold", label: "Gold", primary: "42 92% 48%", accent: "30 92% 55%" },
  { id: "Pink", label: "Pink", primary: "330 80% 58%", accent: "350 82% 60%" },
];

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return { ...DEFAULTS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return DEFAULTS;
  }
}

function write(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent(EVT));
}

/** Puts the saved font, text colour and accent colour on the document. */
export function applyAppearance(settings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const font = FONT_OPTIONS.find((option) => option.id === settings.fontFamily) || FONT_OPTIONS[0];
  root.style.setProperty("--font-body", font.stack);
  root.style.setProperty("--font-heading", font.stack);

  const color = FONT_COLORS.find((option) => option.id === settings.fontColor);
  if (color?.value) root.style.setProperty("--foreground", color.value);
  else root.style.removeProperty("--foreground");

  const accent = ACCENT_COLORS.find((option) => option.id === settings.accentColor);
  if (accent && accent.id !== ACCENT_COLORS[0].id) {
    root.style.setProperty("--primary", accent.primary);
    root.style.setProperty("--ring", accent.primary);
    root.style.setProperty("--accent", accent.accent);
  } else {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--ring");
    root.style.removeProperty("--accent");
  }

  root.classList.toggle("reduce-motion", settings.reduceMotion === true);
}

export function getSetting(key) {
  return read()[key];
}

export function useSettings() {
  const [settings, setSettings] = useState(read);

  // Apply the saved language, theme and appearance as soon as the app mounts.
  useEffect(() => {
    const current = read();
    applyLanguage(current.language);
    document.documentElement.classList.toggle("light", current.darkMode === false);
    document.documentElement.classList.toggle("dark", current.darkMode !== false);
    applyAppearance(current);
  }, []);

  useEffect(() => {
    const refresh = () => setSettings(read());
    window.addEventListener(EVT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const update = useCallback((key, value) => {
    const next = { ...read(), [key]: value };
    write(next);
    setSettings(next);
    // Side effects
    if (key === "language") {
      applyLanguage(value);
    }
    if (key === "darkMode") {
      document.documentElement.classList.toggle("light", !value);
      document.documentElement.classList.toggle("dark", Boolean(value));
      localStorage.setItem("theme", value ? "dark" : "light");
    }
    if (["fontFamily", "fontColor", "accentColor", "reduceMotion"].includes(key)) {
      applyAppearance(next);
    }
  }, []);

  return { settings, update };
}