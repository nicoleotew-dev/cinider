// Surface colour presets for the dulo-style shell (Quick settings → Colour).
export const COLOURS = [
  { id: "onyx", label: "Onyx", hsl: "240 15% 4%" },
  { id: "charcoal", label: "Charcoal", hsl: "240 9% 9%" },
  { id: "pitch", label: "Pitch", hsl: "0 0% 0%" },
];

const KEY = "dulo:colour";

export function loadColour() {
  try {
    return localStorage.getItem(KEY) || "onyx";
  } catch {
    return "onyx";
  }
}

export function applyColour(id) {
  const colour = COLOURS.find((c) => c.id === id) || COLOURS[0];
  if (typeof document !== "undefined") {
    document.documentElement.style.setProperty("--background", colour.hsl);
  }
  try {
    localStorage.setItem(KEY, colour.id);
  } catch {
    /* storage unavailable */
  }
  return colour.id;
}