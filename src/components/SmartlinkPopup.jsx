import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Sparkles } from "lucide-react";
import { isKidsMode } from "@/lib/profiles";

const SMARTLINK = "https://directyp.org/4/b78ce7b4b11c61faec292271ebfbeaa1";
const STORE_KEY = "cinider:smartlink:v1";
const SESSION_KEY = "cinider:smartlink:session";
const COOLDOWN = 24 * 60 * 60 * 1000;
const DELAY = 2500;

// The card shows a different message every time it appears.
const VARIATIONS = [
  { headline: "We found something for you", line: "A quick pick from our partners — have a look." },
  { headline: "Today's pick is waiting", line: "Tap through and see what's inside." },
  { headline: "You might like this one", line: "A fresh pick, just for tonight's watchlist." },
  { headline: "Something new for you", line: "One tap opens it — no sign-up, no fuss." },
  { headline: "This one's worth a look", line: "Handy links picked for Cinider viewers." },
  { headline: "Curious about this?", line: "Give it a quick look before you press play." },
];

const readNextAt = () => {
  try {
    return Number(JSON.parse(localStorage.getItem(STORE_KEY) || "{}").nextAt || 0) || 0;
  } catch {
    return 0;
  }
};

const writeNextAt = (value) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ nextAt: value }));
  } catch {
    /* storage unavailable */
  }
};

const seenThisSession = () => {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
};

const markSession = () => {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    /* storage unavailable */
  }
};

/**
 * Sponsored smartlink card that greets the viewer once a day: it opens a few
 * seconds after the app loads, never repeats in the same session, and tapping
 * "Check it out" puts it on a 24-hour cooldown. Kids profiles never see it.
 */
export default function SmartlinkPopup() {
  const [open, setOpen] = useState(false);
  const [variation, setVariation] = useState(VARIATIONS[0]);

  useEffect(() => {
    if (isKidsMode() || seenThisSession() || Date.now() < readNextAt()) return undefined;
    setVariation(VARIATIONS[Math.floor(Math.random() * VARIATIONS.length)]);
    const timer = setTimeout(() => setOpen(true), DELAY);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  const checkItOut = () => {
    if (Capacitor.isNativePlatform()) window.location.assign(SMARTLINK);
    else window.open(SMARTLINK, "_blank", "noopener,noreferrer");
    setOpen(false);
    markSession();
    writeNextAt(Date.now() + COOLDOWN);
  };

  return (
    <div className="fixed bottom-20 right-3 z-[80] w-[min(320px,calc(100vw-24px))] animate-fade-in md:bottom-6 md:right-6">
      <div className="relative overflow-hidden rounded-2xl border border-primary/40 bg-card p-4 shadow-2xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand" />

        <p className="mb-1.5 text-[9.5px] font-black uppercase tracking-[0.2em] text-muted-foreground">Sponsored</p>
        <p className="flex items-start gap-1.5 text-[15px] font-extrabold leading-snug text-foreground">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {variation.headline}
        </p>
        <p className="mt-1 text-[12px] text-muted-foreground">{variation.line}</p>

        <button
          onClick={checkItOut}
          className="mt-3 h-10 w-full rounded-full bg-brand px-4 text-[13px] font-bold text-primary-foreground transition hover:brightness-110"
        >
          Check it out
        </button>
      </div>
    </div>
  );
}