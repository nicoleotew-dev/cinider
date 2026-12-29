import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Circle,
  Film,
  Home,
  MousePointer2,
  Palette,
  Play,
  Power,
  Radio,
  Search,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  REMOTE_OPEN_EVENT,
  applyTheme,
  applyVolume,
  cycleTheme,
  getMuted,
  getTheme,
  getVolume,
  setMuted,
  setVolume,
} from "@/lib/tvRemote";

const KEY = "grid h-12 w-12 place-items-center rounded-xl border border-border bg-card/90 text-foreground outline-none transition hover:border-primary hover:bg-primary/15 active:scale-95 focus-visible:ring-4 focus-visible:ring-primary/40";
const APP_KEY = "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border border-border bg-card/90 px-2 py-2 text-[11px] font-semibold text-foreground outline-none transition hover:border-primary hover:bg-primary/15 active:scale-95 focus-visible:ring-4 focus-visible:ring-primary/40";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function pageTargets() {
  return [...document.querySelectorAll(FOCUSABLE)].filter((el) => {
    if (el.closest("[data-tv-remote]")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

/** Move the focus on the page behind the remote, spatially. */
function moveFocus(direction) {
  const items = pageTargets();
  if (!items.length) return;
  const active = document.activeElement;
  if (!active || !items.includes(active)) {
    items[0].focus();
    return;
  }
  const a = active.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best = null;
  let bestScore = Infinity;

  items.forEach((el) => {
    if (el === active) return;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax;
    const dy = r.top + r.height / 2 - ay;
    const forward = direction === "up" ? -dy : direction === "down" ? dy : direction === "left" ? -dx : dx;
    if (forward <= 8) return;
    const cross = direction === "up" || direction === "down" ? Math.abs(dx) : Math.abs(dy);
    const score = forward + cross * 1.6;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  });

  if (best) {
    best.focus();
    best.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (direction === "down") window.scrollBy({ top: window.innerHeight * 0.7, behavior: "smooth" });
  if (direction === "up") window.scrollBy({ top: -window.innerHeight * 0.7, behavior: "smooth" });
}

const TvRemote = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [powered, setPowered] = useState(true);
  const [cursorMode, setCursorMode] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMutedState] = useState(false);
  const [theme, setThemeName] = useState("cinider");
  const [pairCode, setPairCode] = useState("----");

  const stateRef = useRef({ cursorMode, cursor });
  stateRef.current = { cursorMode, cursor };

  useEffect(() => {
    setVolumeState(getVolume());
    setMutedState(getMuted());
    setThemeName(getTheme());
    applyTheme(getTheme());
    applyVolume();
  }, []);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(REMOTE_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(REMOTE_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setPairCode(String(Math.floor(1000 + Math.random() * 9000)));
    setCursor({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  }, [open]);

  const pressOk = useCallback(() => {
    const { cursorMode: isCursor, cursor: point } = stateRef.current;
    if (isCursor) {
      const el = document.elementFromPoint(point.x, point.y);
      const target = el?.closest("a,button,[role='button'],input,select");
      if (target) target.click();
      return;
    }
    const active = document.activeElement;
    if (active && !active.closest("[data-tv-remote]")) {
      active.click();
    } else {
      const [first] = pageTargets();
      if (first) first.focus();
    }
  }, []);

  const step = useCallback((direction) => {
    const { cursorMode: isCursor, cursor: point } = stateRef.current;
    if (isCursor) {
      const delta = 32;
      setCursor({
        x: Math.min(window.innerWidth - 8, Math.max(8, point.x + (direction === "left" ? -delta : direction === "right" ? delta : 0))),
        y: Math.min(window.innerHeight - 8, Math.max(8, point.y + (direction === "up" ? -delta : direction === "down" ? delta : 0))),
      });
      return;
    }
    moveFocus(direction);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
      if (map[event.key]) {
        event.preventDefault();
        step(map[event.key]);
      } else if (event.key === "Enter") {
        event.preventDefault();
        pressOk();
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, pressOk, step]);

  const changeVolume = (delta) => {
    const next = setVolume(volume + delta);
    setVolumeState(next);
    setMutedState(getMuted());
  };

  const toggleMute = () => {
    const next = setMuted(!muted);
    setMutedState(next);
  };

  const changeTheme = () => {
    const next = cycleTheme();
    setThemeName(next.id);
  };

  const powerOff = () => {
    setOpen(false);
    if (document.fullscreenElement) document.exitFullscreen?.();
    setPowered(false);
  };

  if (!powered) {
    return (
      <div
        data-tv-remote
        className="fixed inset-0 z-[300] flex flex-col items-center justify-center gap-4 bg-black text-center"
        onClick={() => setPowered(true)}
      >
        <Power className="h-10 w-10 text-white/40" />
        <p className="text-sm font-semibold text-white/60">App closed</p>
        <p className="text-xs text-white/35">Press power to wake</p>
        <button
          onClick={(e) => { e.stopPropagation(); setPowered(true); }}
          className="mt-2 rounded-full border border-white/20 px-5 py-2 text-xs font-bold uppercase tracking-wide text-white/80"
        >
          Power on
        </button>
      </div>
    );
  }

  return (
    <>
      {open && (
        <div data-tv-remote className="fixed inset-x-0 bottom-0 z-[120] mx-auto w-full max-w-[520px] px-2 pb-2">
          <div className="rounded-2xl border border-primary/30 bg-background/95 p-3 shadow-[0_-10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">Phone remote</p>
                <p className="text-xs font-semibold text-foreground">
                  Paired · code <span className="text-primary">{pairCode}</span>
                </p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close remote" className={KEY}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-start gap-3">
              {/* D-pad */}
              <div className="grid shrink-0 grid-cols-3 grid-rows-3 gap-1.5">
                <span />
                <button onClick={() => step("up")} aria-label="Up" className={KEY}><ArrowUp className="h-5 w-5" /></button>
                <span />
                <button onClick={() => step("left")} aria-label="Left" className={KEY}><ArrowLeft className="h-5 w-5" /></button>
                <button onClick={pressOk} aria-label="OK" className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground outline-none active:scale-95 focus-visible:ring-4 focus-visible:ring-primary/40">
                  <span className="text-[11px] font-black uppercase tracking-wide">OK</span>
                </button>
                <button onClick={() => step("right")} aria-label="Right" className={KEY}><ArrowRight className="h-5 w-5" /></button>
                <span />
                <button onClick={() => step("down")} aria-label="Down" className={KEY}><ArrowDown className="h-5 w-5" /></button>
                <span />
              </div>

              <div className="flex-1 space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <button onClick={powerOff} aria-label="Power off" className={`${KEY} border-destructive/50 text-destructive hover:bg-destructive/15`}>
                    <Power className="h-5 w-5" />
                  </button>
                  <button onClick={toggleMute} aria-label="Mute" className={KEY}>
                    {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                  <button onClick={() => setCursorMode((v) => !v)} aria-label="Mouse mode" className={`${KEY} ${cursorMode ? "border-primary bg-primary/20 text-primary" : ""}`}>
                    <MousePointer2 className="h-5 w-5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => changeVolume(0.1)} aria-label="Volume up" className={KEY}>
                    <span className="flex items-center gap-1 text-[11px] font-bold"><Volume2 className="h-4 w-4" />+</span>
                  </button>
                  <button onClick={() => changeVolume(-0.1)} aria-label="Volume down" className={KEY}>
                    <span className="flex items-center gap-1 text-[11px] font-bold"><Volume1 className="h-4 w-4" />−</span>
                  </button>
                </div>
                <button onClick={changeTheme} className="flex w-full items-center justify-between rounded-xl border border-border bg-card/90 px-3 py-2 text-[11px] font-bold text-foreground outline-none hover:border-primary focus-visible:ring-4 focus-visible:ring-primary/40">
                  <span className="flex items-center gap-2"><Palette className="h-4 w-4 text-primary" /> Theme</span>
                  <span className="uppercase tracking-wide text-muted-foreground">{theme}</span>
                </button>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-5 gap-1.5">
              <button onClick={() => { navigate("/home"); setOpen(false); }} className={APP_KEY}><Home className="h-4 w-4" />Home</button>
              <button onClick={() => { navigate("/search"); setOpen(false); }} className={APP_KEY}><Search className="h-4 w-4" />Search</button>
              <button onClick={() => { navigate("/settings"); setOpen(false); }} className={APP_KEY}><Settings className="h-4 w-4" />Settings</button>
              <button onClick={pressOk} className={APP_KEY}><Play className="h-4 w-4" />Play</button>
              <button onClick={() => { navigate("/movies"); setOpen(false); }} className={APP_KEY}><Film className="h-4 w-4" />Movies</button>
            </div>

            <p className="mt-2 flex items-center gap-1 px-1 text-[10px] text-muted-foreground">
              <Circle className="h-2 w-2 fill-primary text-primary" />
              {cursorMode ? "Mouse mode — move the cursor, OK to click" : "D-pad moves focus · OK selects"}
            </p>
          </div>
        </div>
      )}

      {open && cursorMode && (
        <div
          data-tv-remote
          className="pointer-events-none fixed z-[130] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-primary/30 shadow-lg"
          style={{ left: cursor.x, top: cursor.y }}
        />
      )}
    </>
  );
};

export default TvRemote;