// Local, per-device viewer profiles (Netflix-style "Who's watching?").

const KEY = "cinider:profiles:v1";
const ACTIVE = "cinider:profile:active";
export const PROFILES_EVENT = "cinider:profiles:changed";

export const PROFILE_COLORS = ["#E50914", "#F59E0B", "#10B981", "#3B82F6", "#A855F7", "#EC4899"];
const DEFAULTS = [
  { id: "main", name: "Family", color: "#E50914", kids: false },
  { id: "kids", name: "Kids", color: "#10B981", kids: true },
];

const emit = () => window.dispatchEvent(new CustomEvent(PROFILES_EVENT));

export function loadProfiles() {
  try { const s = localStorage.getItem(KEY); const p = s ? JSON.parse(s) : null; return Array.isArray(p) && p.length ? p : DEFAULTS; } catch { return DEFAULTS; }
}
export function saveProfiles(list) { localStorage.setItem(KEY, JSON.stringify(list)); emit(); }
export function getActiveProfile() {
  try { const id = sessionStorage.getItem(ACTIVE); return loadProfiles().find((p) => p.id === id) || null; } catch { return null; }
}
export function setActiveProfile(id) {
  if (id) sessionStorage.setItem(ACTIVE, id); else sessionStorage.removeItem(ACTIVE);
  emit();
}
/** True when the current viewer should only see family-friendly titles. */
export function isKidsMode() {
  if (getActiveProfile()?.kids) return true;
  try { return JSON.parse(localStorage.getItem("app_settings") || "{}").parentalControl === true; } catch { return false; }
}
/** TMDB genres considered safe for the Kids profile. */
export const KIDS_GENRES = [16, 10751, 10762];

/** Storage key for data that belongs to the active profile (history, stats, continue watching). */
export function profileScopedKey(base) {
  const profile = getActiveProfile();
  return profile && profile.id !== "main" ? `${base}:${profile.id}` : base;
}

/** Age of the active kids profile, when a kid is watching. */
export function kidsAge() {
  const profile = getActiveProfile();
  return profile?.kids ? Number(profile.age) || 8 : null;
}