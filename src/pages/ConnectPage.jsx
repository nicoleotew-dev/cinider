import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Smartphone } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { emitCommand } from "@/lib/tvCommands";
import {
  createSession, findSessionByCode, getSession, readStoredSessionId, storeSessionId, subscribeLocal,
} from "@/lib/remoteChannel";

/** TV side of the phone remote: shows a pairing code + QR and applies remote commands. */
export default function ConnectPage() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState("");
  const [message, setMessage] = useState("");
  const [origin, setOrigin] = useState("");
  const lastSeq = useRef(0);

  useEffect(() => {
    setOrigin(window.location.origin);
    let cancelled = false;
    const existing = readStoredSessionId();
    (existing ? getSession(existing) : Promise.resolve(null))
      .then((found) => (found || createSession()))
      .then((created) => {
        if (cancelled) return;
        lastSeq.current = created.seq || 0;
        storeSessionId(created.id);
        setSession(created);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setMessage("Could not start pairing. Check your connection and reload.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Commands from the same browser (instant) …
  useEffect(
    () =>
      subscribeLocal(({ command, payload }) => {
        if (command) emitCommand(command, payload);
      }),
    [],
  );

  // … and from a phone on another device (polled).
  useEffect(() => {
    if (!session?.id) return undefined;
    const timer = window.setInterval(async () => {
      const fresh = await getSession(session.id);
      if (fresh && (fresh.seq || 0) > lastSeq.current) {
        lastSeq.current = fresh.seq || 0;
        if (fresh.command) emitCommand(fresh.command, fresh.payload || null);
      }
    }, 1300);
    return () => window.clearInterval(timer);
  }, [session?.id]);

  const pair = async (event) => {
    event.preventDefault();
    setMessage("");
    const found = await findSessionByCode(entered);
    if (!found) {
      setMessage("No remote found with that code.");
      return;
    }
    lastSeq.current = found.seq || 0;
    storeSessionId(found.id);
    setSession(found);
    setEntered("");
    setMessage("Remote connected.");
  };

  const remoteLink = session && origin ? `${origin}/remote?code=${session.code}` : "";

  return (
    <AppLayout>
      <SEO title="Connect phone remote – Dulo" description="Pair your phone with this screen to use it as a remote." />

      <div className="mx-auto max-w-3xl py-4 md:py-10">
        <h1 className="text-3xl font-black tracking-tight text-foreground md:text-5xl">Connect phone remote</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Scan the code with your phone camera, or open the remote link and type the code shown here. Your phone then controls this screen.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-[260px_1fr]">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
            {loading ? (
              <div className="grid h-[220px] place-items-center text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                {remoteLink && (
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&data=${encodeURIComponent(remoteLink)}`}
                    alt="Remote pairing QR code"
                    className="mx-auto h-[200px] w-[200px] rounded-xl bg-white p-2"
                  />
                )}
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Your code</p>
                <p className="text-3xl font-black tracking-[0.28em] text-primary">{session?.code}</p>
              </>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <Smartphone className="h-4 w-4 text-primary" /> Enter a code from your phone
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Opened the remote first? Type the code it shows here.
            </p>
            <form onSubmit={pair} className="mt-4 flex flex-wrap gap-2">
              <input
                value={entered}
                onChange={(event) => setEntered(event.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="h-11 w-[160px] rounded-xl border border-white/15 bg-black/40 px-4 text-center text-lg font-bold tracking-[0.3em] text-foreground outline-none focus:border-primary"
              />
              <button type="submit" className="rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110">
                Connect
              </button>
            </form>
            {message && <p className="mt-3 text-[13px] font-medium text-primary">{message}</p>}

            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/remote" className="rounded-full bg-white px-4 py-2 text-[13px] font-bold text-black">
                Open remote on this device
              </Link>
              <Link to="/settings" className="rounded-full border border-white/15 px-4 py-2 text-[13px] font-semibold text-foreground">
                Settings
              </Link>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
              Tip: arrow keys on a keyboard or a TV remote move the highlight, Enter/OK opens it.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}