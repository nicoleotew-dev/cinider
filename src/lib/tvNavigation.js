export const TV_SECTION_KEY = "cinider:tv:active-section";
export const TV_SECTION_EVENT = "cinider:tv-section-change";

export const SECTION_ROUTES = {
  "/home": "home",
  "/": "home",
  "/search": "search",
  "/movies": "movies",
  "/tv": "tv",
  "/animation": "anime",
  "/providers": "providers",
  "/my-list": "list",
  "/liked": "liked",
  "/settings": "settings",
  "/stats": "stats",
  "/recap": "recap",
  "/awards": "awards",
  "/kids": "kids",
  "/youtube-kids": "kids",
};

export function sectionForPath(pathname) {
  if (SECTION_ROUTES[pathname]) return SECTION_ROUTES[pathname];
  if (pathname.startsWith("/movie/") || pathname.startsWith("/watch/movie/")) return null;
  if (pathname.startsWith("/tv/") || pathname.startsWith("/watch/tv/")) return null;
  return null;
}

export function getTvSection() {
  try {
    return localStorage.getItem(TV_SECTION_KEY) || "home";
  } catch {
    return "home";
  }
}

export function setTvSection(section) {
  try {
    localStorage.setItem(TV_SECTION_KEY, section);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(TV_SECTION_EVENT, { detail: { section } }));
}
