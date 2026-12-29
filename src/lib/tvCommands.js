// Shared TV/remote command bus. The phone remote and the on-screen remote panel
// both emit these; the app listens and moves focus / playback accordingly.
import { getVolume, setVolume, getMuted, setMuted } from "@/lib/tvRemote";

export const TV_COMMAND_EVENT = "dulo:tv-command";

export function emitCommand(name, payload = null) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TV_COMMAND_EVENT, { detail: { name, payload } }));
}

export function onCommand(handler) {
  const listener = (event) => handler(event.detail || {});
  window.addEventListener(TV_COMMAND_EVENT, listener);
  return () => window.removeEventListener(TV_COMMAND_EVENT, listener);
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])';

export function focusables() {
  return Array.from(document.querySelectorAll(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null && !el.hasAttribute("data-no-focus") && el.getAttribute("aria-hidden") !== "true",
  );
}

/** Spatial d-pad movement between the visible focusable elements. */
export function moveFocus(direction) {
  const list = focusables();
  if (!list.length) return;
  const current = document.activeElement;
  if (!current || !list.includes(current)) {
    const first = list.find((el) => el.getAttribute("data-tv-active") === "true")
      || list.find((el) => el.matches('[data-tv-initial-focus="true"]'))
      || list[0];
    first.focus();
    first.scrollIntoView({ block: "nearest", inline: "nearest" });
    return;
  }
  const from = current.getBoundingClientRect();
  const cx = from.left + from.width / 2;
  const cy = from.top + from.height / 2;

  let best = null;
  let bestScore = Infinity;
  for (const el of list) {
    if (el === current) continue;
    if (el.closest("[aria-hidden='true']")) continue;
    const rect = el.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - cx;
    const dy = rect.top + rect.height / 2 - cy;

    let primary;
    let secondary;
    if (direction === "left") {
      if (dx > -12) continue;
      primary = -dx;
      secondary = Math.abs(dy);
    } else if (direction === "right") {
      if (dx < 12) continue;
      primary = dx;
      secondary = Math.abs(dy);
    } else if (direction === "up") {
      if (dy > -12) continue;
      primary = -dy;
      secondary = Math.abs(dx);
    } else {
      if (dy < 12) continue;
      primary = dy;
      secondary = Math.abs(dx);
    }
    const score = primary + secondary * 2.4;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  if (best) {
    best.focus({ preventScroll: true });
    best.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

export function clickFocused() {
  const el = document.activeElement;
  if (!el || el === document.body) return;
  if (typeof el.click === "function") el.click();
}

export function togglePlayback() {
  const media = Array.from(document.querySelectorAll("video,audio"))[0];
  if (!media) return;
  if (media.paused) media.play().catch(() => {});
  else media.pause();
}

export function volumeStep(delta) {
  setVolume(getVolume() + delta);
}

export function toggleMute() {
  setMuted(!getMuted());
}

// The only accent is the Cinider logo red — no other hues.
const ACCENTS = ["339 82% 48%"];
const ACCENT_KEY = "dulo:accent";

/** Clears any stored accent so the app always paints the logo palette. */
export function applyAccent() {
  if (typeof document === "undefined") return;
  document.documentElement.style.removeProperty("--primary");
  document.documentElement.style.removeProperty("--ring");
  try {
    localStorage.removeItem(ACCENT_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function loadAccent() {
  return ACCENTS[0];
}

export function cycleAccent() {
  applyAccent();
}

// Cursor ("mouse") mode, shared with the cursor overlay.
let mouseMode = false;
const mouseListeners = new Set();

export function isMouseMode() {
  return mouseMode;
}

export function setMouseMode(value) {
  mouseMode = !!value;
  mouseListeners.forEach((fn) => fn(mouseMode));
}

export function onMouseMode(fn) {
  mouseListeners.add(fn);
  return () => mouseListeners.delete(fn);
}