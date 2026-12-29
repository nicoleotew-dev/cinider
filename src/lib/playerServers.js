export const PLAYER_SERVER_EVENT = "cinider:player-servers:changed";
const STORAGE_KEY = "cinider:player-servers";

const path = (base, suffix = "") => (type, id, season, episode) =>
  type === "movie" ? `${base}/movie/${id}${suffix}` : `${base}/tv/${id}/${season}/${episode}${suffix}`;

// Mirror hosts of the same embed provider, tried in order — pressing Retry in
// the player moves down the list.
export const MIRROR_HOSTS = [
  "https://cinesrc.st/embed",
  "https://vidy.st",
  "https://vidlink.pro",
  "https://embedmaster.link",
];

// Order here is the order shown in the player. First entry is the default.
export const PLAYER_SERVERS = {
  vidzen: { name: "Vale", url: path("https://vidzen.fun") },
  cinesrc: { name: "Cinesrc", url: path("https://cinesrc.st/embed") },
  vidy: { name: "Vidy", url: path("https://vidy.st") },
  vidlink: { name: "Astra", url: path("https://vidlink.pro") },
  embedmaster: { name: "Embedmaster", url: path("https://embedmaster.link") },
  cinanime: { name: "Cinanime", url: path("https://anigato.lol/embed"), anime: true },
  // Only reachable from Settings → Player servers; never listed in the player.
  custom: { name: "My server", custom: true, url: () => "" },
};

export const DEFAULT_PLAYER_SOURCE = "vidzen";

/** Anime plays on Cinanime (anigato.lol) by default. */
export const ANIME_SOURCE = "cinanime";

export const isAnimeTitle = (data) =>
  Boolean(data) &&
  (data.genres || []).some((genre) => genre.id === 16) &&
  (data.original_language === "ja" || (data.origin_country || []).includes("JP"));

export const PLAYER_SOURCE_OPTIONS = Object.keys(PLAYER_SERVERS)
  .filter((id) => !PLAYER_SERVERS[id].custom)
  .map((id) => ({
    id,
    label: PLAYER_SERVERS[id].name,
  }));

export function getPlayerSourceOptions() {
  const options = [...PLAYER_SOURCE_OPTIONS];
  if (loadServerOverrides().custom) options.push({ id: "custom", label: "My server" });
  return options;
}

/** Player sandbox — when on, every server plays inside a sandbox that blocks pop-ups and redirects. Off by default; the shield in the player turns it on. */
export function isRedirectBlockOn() {
  try { const v = localStorage.getItem("cinider:tv:blockRedirects"); return v ? JSON.parse(v) === true : false; } catch { return false; }
}

/** Turn the sandbox on or off (settings + player shield). Returns the saved value. */
export function setRedirectBlock(on) {
  const value = on === true;
  try { localStorage.setItem("cinider:tv:blockRedirects", JSON.stringify(value)); } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(PLAYER_SERVER_EVENT));
  return value;
}

/** True when the player should run inside the sandbox that blocks pop-ups and redirects. */
export function isSandboxed() {
  return isRedirectBlockOn();
}

export function loadServerOverrides() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) : {};
  } catch {
    return {};
  }
}

export function saveServerOverride(source, template) {
  const overrides = loadServerOverrides();
  const cleaned = template.trim();
  if (cleaned) overrides[source] = cleaned;
  else delete overrides[source];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new CustomEvent(PLAYER_SERVER_EVENT));
}

export function getEmbedUrl(source, type, id, season, episode, attempt = 0) {
  const server = PLAYER_SERVERS[source];
  if (!server) return "";

  const custom = loadServerOverrides()[source]?.trim();
  if (!custom) return server.custom ? "" : server.url(type, id, season, episode, attempt);

  // Keep older saved templates working, while new settings only require a
  // plain server link. This also lets existing users migrate without resets.
  const hasIdToken = custom.includes("{id}");
  if (hasIdToken) {
    return custom
      .split("{type}").join(type)
      .split("{id}").join(encodeURIComponent(id))
      .split("{season}").join(String(season))
      .split("{episode}").join(String(episode));
  }

  const encodedId = encodeURIComponent(id);
  const clean = custom.replace(/\/$/, "");

  // Query-style players commonly use links such as `...?tmdb=`. Add the
  // title ID and TV episode details without making users write templates.
  if (/[?&](tmdb|id)=$/i.test(clean) || clean.endsWith("=")) {
    const withId = `${clean}${encodedId}`;
    return type === "tv" ? `${withId}&season=${season}&episode=${episode}` : withId;
  }

  // If the pasted address already ends in movie/tv, keep that server's path
  // shape and switch the media segment when necessary.
  if (/\/(movie|tv)$/i.test(clean)) {
    const mediaBase = clean.replace(/\/(movie|tv)$/i, `/${type}`);
    return type === "tv"
      ? `${mediaBase}/${encodedId}/${season}/${episode}`
      : `${mediaBase}/${encodedId}`;
  }

  return type === "tv"
    ? `${clean}/tv/${encodedId}/${season}/${episode}`
    : `${clean}/movie/${encodedId}`;
}