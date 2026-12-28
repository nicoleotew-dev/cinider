export const AD_SLOTS_EVENT = "cinider:ad-slots:changed";
const STORAGE_KEY = "cinider:ad-slots:v1";

/** The five banner placements the app renders. */
export const AD_SLOTS = [
  { id: "home-top", label: "Home — top" },
  { id: "home-bottom", label: "Home — bottom" },
  { id: "movies", label: "Movies page" },
  { id: "tv", label: "TV page" },
  { id: "live-tv", label: "Live TV" },
];

export function loadAdSlots() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : {};
    return AD_SLOTS.reduce((map, slot) => ({ ...map, [slot.id]: saved[slot.id] !== false }), {});
  } catch {
    return AD_SLOTS.reduce((map, slot) => ({ ...map, [slot.id]: true }), {});
  }
}

export function setAdSlot(id, on) {
  const next = { ...loadAdSlots(), [id]: on === true };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(AD_SLOTS_EVENT));
  return next;
}

export const isAdSlotOn = (id) => (id ? loadAdSlots()[id] !== false : true);