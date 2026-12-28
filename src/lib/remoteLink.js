// Phone ↔ TV link over a public relay (ntfy.sh). The TV shows a QR with a short code;
// the phone page publishes commands to that code's topic and the TV listens.

const CODE_KEY = "cinider:remote:code";
const topic = (code) => `cinider-remote-${code.toLowerCase()}`;

export function getTvCode() {
  let c = localStorage.getItem(CODE_KEY);
  if (!c) {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => abc[b % abc.length]).join("");
    localStorage.setItem(CODE_KEY, c);
  }
  return c;
}

export async function sendRemote(code, cmd) {
  await fetch(`https://ntfy.sh/${topic(code)}`, { method: "POST", body: JSON.stringify(cmd) });
}

export function listenRemote(code, onCmd) {
  const es = new EventSource(`https://ntfy.sh/${topic(code)}/sse`);
  es.onmessage = (e) => {
    try { const m = JSON.parse(e.data); if (m.event === "message" && m.message) onCmd(JSON.parse(m.message)); } catch { /* ignore */ }
  };
  return () => es.close();
}

const WL_KEY = "cinider:watchlist:tmdb";
export const loadTmdbWatchlist = () => { try { return JSON.parse(localStorage.getItem(WL_KEY) || "[]"); } catch { return []; } };
export function addTmdbWatchlist(item) {
  const list = loadTmdbWatchlist().filter((x) => !(x.id === item.id && x.kind === item.kind));
  localStorage.setItem(WL_KEY, JSON.stringify([item, ...list]));
  window.dispatchEvent(new Event("mylist-updated"));
}
export function removeTmdbWatchlist(kind, id) {
  localStorage.setItem(WL_KEY, JSON.stringify(loadTmdbWatchlist().filter((x) => !(x.id === id && x.kind === kind))));
  window.dispatchEvent(new Event("mylist-updated"));
}