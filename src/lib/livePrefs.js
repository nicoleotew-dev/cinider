// Favourite / liked live channels, kept on this device.
export const PREFS_EVENT = "cinider:live:prefs";

const FAV_KEY = "cinider:live:favourites";
const LIKE_KEY = "cinider:live:likes";

const read = (key) => {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const write = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(PREFS_EVENT));
};

export const getFavourites = () => read(FAV_KEY);
export const isFavourite = (id) => Boolean(id) && read(FAV_KEY).includes(id);
export const isLiked = (id) => Boolean(id) && read(LIKE_KEY).includes(id);

export const toggleFavourite = (id) => {
  if (!id) return;
  const list = read(FAV_KEY);
  write(FAV_KEY, list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
};

export const toggleLike = (id) => {
  if (!id) return;
  const list = read(LIKE_KEY);
  write(LIKE_KEY, list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
};

const PLAYS_KEY = "cinider:live:plays";

/** Most watched channels: [{ id, count }], highest first. */
export const getPlays = () => read(PLAYS_KEY).sort((a, b) => b.count - a.count);

export const recordPlay = (id) => {
  if (!id) return;
  const list = read(PLAYS_KEY);
  const hit = list.find((entry) => entry.id === id);
  write(PLAYS_KEY, hit
    ? list.map((entry) => (entry.id === id ? { ...entry, count: entry.count + 1 } : entry))
    : [...list, { id, count: 1 }]);
};