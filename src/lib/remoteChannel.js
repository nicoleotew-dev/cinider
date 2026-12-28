const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

// Phone ↔ TV remote pairing. A RemoteSession record is the shared channel:
// the phone writes a command + sequence number, the TV polls and applies it.
// Same-device control also works instantly over BroadcastChannel.

const STORAGE_KEY = "dulo:remote:session";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const channel =
  typeof window !== "undefined" && "BroadcastChannel" in window ? new BroadcastChannel("dulo-remote") : null;

export function sendLocal(command, payload = null) {
  if (typeof window === "undefined") return;
  channel?.postMessage({ command, payload });
  window.dispatchEvent(new CustomEvent("dulo:remote-command", { detail: { command, payload } }));
}

export function subscribeLocal(handler) {
  if (typeof window === "undefined") return () => {};
  const onMessage = (event) => handler(event.data);
  const onEvent = (event) => handler(event.detail);
  channel?.addEventListener("message", onMessage);
  window.addEventListener("dulo:remote-command", onEvent);
  return () => {
    channel?.removeEventListener("message", onMessage);
    window.removeEventListener("dulo:remote-command", onEvent);
  };
}

export function randomCode() {
  const bytes = new Uint32Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => CODE_CHARS[n % CODE_CHARS.length]).join("");
}

export function readStoredSessionId() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function storeSessionId(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* storage unavailable */
  }
}

export async function createSession() {
  const session = await db.entities.RemoteSession.create({
    code: randomCode(),
    device_name: "Dulo screen",
    command: "",
    payload: "",
    seq: 0,
  });
  storeSessionId(session.id);
  return session;
}

export async function findSessionByCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  if (clean.length < 4) return null;
  const rows = await db.entities.RemoteSession.filter({ code: clean }, "-created_date", 1);
  return rows?.[0] || null;
}

export async function getSession(id) {
  if (!id) return null;
  try {
    return await db.entities.RemoteSession.get(id);
  } catch {
    return null;
  }
}

export async function pushCommand(session, command, payload = "") {
  if (!session?.id) return session;
  const seq = (session.seq || 0) + 1;
  await db.entities.RemoteSession.update(session.id, {
    command,
    payload: payload ? String(payload) : "",
    seq,
  });
  return { ...session, command, payload: payload ? String(payload) : "", seq };
}