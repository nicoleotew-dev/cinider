// IPTV playlists for Live TV. Playlists are public M3U/M3U8 lists fetched in the browser.
// The built-in source is iptv-org; viewers can add their own playlist links.
export const BASE_PLAYLISTS = [
  { id: "iptvorg", name: "iptv-org", url: "https://iptv-org.github.io/iptv/index.m3u" },
];

export const PLAYLISTS_EVENT = "cinider:iptv:playlists";
const CUSTOM_KEY = "cinider:iptv:playlists";
const MAX_CHANNELS = 2000;

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "My playlist";
  }
};

export function loadCustomPlaylists() {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((item) => item?.url) : [];
  } catch {
    return [];
  }
}

const persist = (list) => {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(PLAYLISTS_EVENT));
  return list;
};

export function addCustomPlaylist(url, name) {
  const clean = (url || "").trim();
  const list = loadCustomPlaylists();
  if (!clean || list.some((item) => item.url === clean)) return list;
  return persist([
    ...list,
    { id: `custom-${Date.now()}`, name: (name || "").trim() || hostOf(clean), url: clean },
  ]);
}

export function removeCustomPlaylist(id) {
  return persist(loadCustomPlaylists().filter((item) => item.id !== id));
}

export const allPlaylists = () => [...BASE_PLAYLISTS, ...loadCustomPlaylists()];

/** Parses an M3U playlist into channel records. */
export function parseM3U(text, playlist) {
  const channels = [];
  let pending = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF")) {
      const name = line.split(",").slice(1).join(",").trim();
      pending = {
        name: name || "Channel",
        logo: /tvg-logo="([^"]*)"/.exec(line)?.[1] || "",
        group: /group-title="([^"]*)"/.exec(line)?.[1] || "",
      };
    } else if (line.startsWith("#")) {
      continue;
    } else if (pending) {
      channels.push({
        id: `${playlist.id}-${channels.length}`,
        url: line,
        playlist: playlist.name,
        ...pending,
      });
      pending = null;
      if (channels.length >= MAX_CHANNELS) break;
    }
  }
  return channels;
}

export async function fetchPlaylist(playlist) {
  const response = await fetch(playlist.url, { cache: "force-cache" });
  if (!response.ok) throw new Error(`${playlist.name} failed (${response.status})`);
  const text = await response.text();
  return parseM3U(text, playlist);
}

const numberChannels = (list) =>
  [...list]
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))
    .map((channel, index) => ({ ...channel, number: index + 1 }));

/**
 * Loads the sources one after another, iptv-org first, handing back the merged
 * list after every source so channels appear as soon as the first one lands.
 */
export async function fetchChannelsProgressive(onUpdate, playlists = allPlaylists()) {
  const seen = new Set();
  const merged = [];

  for (const playlist of playlists) {
    try {
      const list = await fetchPlaylist(playlist);
      list.forEach((channel) => {
        const key = channel.name.toLowerCase().replace(/\s+/g, " ").trim();
        if (!key || seen.has(key)) return;
        seen.add(key);
        merged.push(channel);
      });
      onUpdate?.(numberChannels(merged));
    } catch {
      /* a source that fails is skipped, the rest still load */
    }
  }

  return numberChannels(merged);
}

export const CATEGORIES = ["All", "Sports", "News", "Movies", "Series", "Kids", "Music", "Documentary", "Entertainment"];

export function matchesCategory(channel, category) {
  if (category === "All") return true;
  return `${channel.group} ${channel.name}`.toLowerCase().includes(category.toLowerCase());
}

// Words that mark a channel as kids-safe (group or name).
const KIDS_WORDS = [
  "kids", "kid", "children", "child", "cartoon", "toon", "junior", "jr", "baby",
  "nick", "nickelodeon", "nicktoons", "disney", "boomerang", "pogo", "chutti",
  "cbeebies", "pbs kids", "jimjam", "jim jam", "dreamworks", "pokemon", "dora",
  "anime", "cn", "babytv", "ducktv", "minika", "spacetoon", "moonbug",
];

export function isKidsChannel(channel) {
  const text = `${channel.group || ""} ${channel.name || ""}`.toLowerCase();
  return KIDS_WORDS.some((word) => new RegExp(`(^|[^a-z])${word.replace(/ /g, "\\s")}([^a-z]|$)`).test(text));
}

/** Kids profiles only ever see kids channels. */
export function filterKidsChannels(channels) {
  return channels.filter(isKidsChannel);
}

const COUNTRY_LABELS = {
  US: "United States", UK: "United Kingdom", CA: "Canada", AU: "Australia", IN: "India",
  FR: "France", DE: "Germany", ES: "Spain", IT: "Italy", PT: "Portugal", BR: "Brazil",
  MX: "Mexico", AR: "Argentina", NL: "Netherlands", BE: "Belgium", SE: "Sweden",
  NO: "Norway", DK: "Denmark", FI: "Finland", PL: "Poland", RU: "Russia", UA: "Ukraine",
  TR: "Türkiye", AE: "United Arab Emirates", SA: "Saudi Arabia", QA: "Qatar", EG: "Egypt",
  ZA: "South Africa", NG: "Nigeria", KE: "Kenya", GH: "Ghana", JP: "Japan", KR: "Korea",
  CN: "China", TW: "Taiwan", HK: "Hong Kong", PH: "Philippines", ID: "Indonesia",
  MY: "Malaysia", SG: "Singapore", TH: "Thailand", VN: "Vietnam", PK: "Pakistan",
  BD: "Bangladesh", LK: "Sri Lanka", IR: "Iran", IL: "Israel", GR: "Greece",
  CZ: "Czechia", RO: "Romania", HU: "Hungary", AT: "Austria", CH: "Switzerland",
  IE: "Ireland", NZ: "New Zealand", CL: "Chile", CO: "Colombia", PE: "Peru",
};

/** Two-letter country code from a group like "US | News" or "[UK] Entertainment". */
export function channelCountry(channel) {
  const group = (channel.group || "").trim();
  const match = /^\[?([A-Za-z]{2})\]?\s*[|:·-]/.exec(group) || /\[([A-Za-z]{2})\]/.exec(`${group} ${channel.name || ""}`);
  const code = match?.[1]?.toUpperCase();
  return code && COUNTRY_LABELS[code] ? code : "";
}

export function countryLabel(code) {
  return COUNTRY_LABELS[code] || code;
}

/** Countries present in the loaded channels, most channels first. */
export function countriesOf(channels) {
  const counts = new Map();
  channels.forEach((channel) => {
    const code = channelCountry(channel);
    if (code) counts.set(code, (counts.get(code) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([code, count]) => ({ code, label: countryLabel(code), count }))
    .sort((a, b) => b.count - a.count);
}