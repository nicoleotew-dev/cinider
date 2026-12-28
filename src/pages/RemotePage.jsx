import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Home, Keyboard, Maximize2,
  MousePointer2, Palette, Pause, Play, Power, Radio, Search, Settings, SkipBack, SkipForward, Star,
  Volume1, Volume2, VolumeX,
} from "lucide-react";
import SEO from "@/components/SEO";
import { createSession, findSessionByCode, pushCommand, sendLocal } from "@/lib/remoteChannel";

const Key = ({ onPress, label, children, className = "" }) => (
  <button
    onClick={onPress}
    aria-label={label}
    title={label}
    className={`grid h-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-white transition active:scale-95 active:bg-white/25 ${className}`}
  >
    {children}
  </button>
);

/** Phone remote, styled after the dulo phone remote. */
export default function RemotePage() {
  const [session, setSession] = useState(null);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("Connecting…");

  useEffect(() => {
    const queryCode = new URLSearchParams(window.location.search).get("code");
    if (queryCode) {
      findSessionByCode(queryCode)
        .then((found) => {
          if (found) {
            setSession(found);
            setCode(found.code);
            setStatus("Connected to your screen");
          } else {
            setStatus("That code has expired. Enter the new code from your TV.");
          }
        })
        .catch(() => setStatus("Could not reach your screen."));
      return;
    }
    createSession()
      .then((created) => {
        setSession(created);
        setCode(created.code);
        setStatus("Enter this code on your TV");
      })
      .catch(() => setStatus("Could not create a pairing code."));
  }, []);

  const press = async (command) => {
    sendLocal(command);
    if (!session) return;
    try {
      const next = await pushCommand(session, command);
      setSession(next);
    } catch {
      setStatus("Lost connection to the screen.");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#7b3ff2] px-4 py-8">
      <SEO title="Phone remote – Dulo" description="Use your phone as the remote for Dulo." />

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full border border-white/15" />
        <div className="absolute left-1/2 top-10 h-[700px] w-[700px] -translate-x-1/2 rounded-full border border-white/10" />
        <div className="absolute left-1/2 top-24 h-[900px] w-[900px] -translate-x-1/2 rounded-full border border-white/5" />
        <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-[380px] flex-col items-center">
        <svg viewBox="0 0 120 80" className="mb-4 h-16 w-24 text-white" aria-hidden="true">
          <path d="M20 60a56 56 0 0 1 80 0" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <path d="M38 66a30 30 0 0 1 44 0" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        </svg>

        <div className="w-full rounded-[42px] border border-black/60 bg-[#0a0a10] p-5 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
          <div className="flex items-center justify-between">
            <button
              onClick={() => press("power")}
              aria-label="Power"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/70 transition active:bg-white/20"
            >
              <Power className="h-[18px] w-[18px]" />
            </button>
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]" />
            <Link to="/connect" aria-label="Pairing code" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/70 transition active:bg-white/20">
              <Settings className="h-[18px] w-[18px]" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Key onPress={() => press("back")} label="Back"><ArrowLeft className="h-5 w-5" /></Key>
            <Key onPress={() => press("home")} label="Home"><Home className="h-5 w-5" /></Key>
            <Key onPress={() => press("fullscreen")} label="Fullscreen"><Maximize2 className="h-5 w-5" /></Key>
          </div>

          <div className="mx-auto mt-4 grid w-[228px] grid-cols-3 grid-rows-3 gap-2">
            <Key onPress={() => press("up")} label="Up" className="col-start-2 row-start-1">
              <ChevronUp className="h-5 w-5" />
            </Key>
            <Key onPress={() => press("left")} label="Left" className="col-start-1 row-start-2">
              <ChevronLeft className="h-5 w-5" />
            </Key>
            <button
              onClick={() => press("ok")}
              aria-label="OK"
              className="col-start-2 row-start-2 grid h-14 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-lg transition active:scale-95"
            >
              OK
            </button>
            <Key onPress={() => press("right")} label="Right" className="col-start-3 row-start-2">
              <ChevronRight className="h-5 w-5" />
            </Key>
            <Key onPress={() => press("down")} label="Down" className="col-start-2 row-start-3">
              <ChevronDown className="h-5 w-5" />
            </Key>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Key onPress={() => press("mute")} label="Mute"><VolumeX className="h-5 w-5" /></Key>
            <Key onPress={() => press("theme")} label="Theme"><Star className="h-5 w-5" /></Key>
            <Key onPress={() => press("search")} label="Search"><Keyboard className="h-5 w-5" /></Key>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2">
            <Key onPress={() => press("back")} label="Previous"><SkipBack className="h-5 w-5" /></Key>
            <Key onPress={() => press("play")} label="Play or pause"><Pause className="h-5 w-5" /></Key>
            <Key onPress={() => press("play")} label="Next"><SkipForward className="h-5 w-5" /></Key>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2">
            <Key onPress={() => press("voldown")} label="Volume down"><Volume1 className="h-5 w-5" /></Key>
            <Key onPress={() => press("volup")} label="Volume up"><Volume2 className="h-5 w-5" /></Key>
            <Key onPress={() => press("livetv")} label="Live TV"><Radio className="h-5 w-5" /></Key>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <Key onPress={() => press("mouse")} label="Cursor"><MousePointer2 className="h-5 w-5" /></Key>
            <Key onPress={() => press("theme")} label="Colour"><Palette className="h-5 w-5" /></Key>
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/50">Pairing code</p>
            <p className="text-xl font-black tracking-[0.3em] text-white">{code || "······"}</p>
            <p className="mt-1 text-[11px] text-white/60">{status}</p>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Link to="/home" className="rounded-full bg-white px-4 py-2 text-[12px] font-bold text-black">
            Open Dulo
          </Link>
          <Link to="/connect" className="rounded-full border border-white/30 px-4 py-2 text-[12px] font-semibold text-white">
            Connect this screen
          </Link>
        </div>
      </div>
    </div>
  );
}