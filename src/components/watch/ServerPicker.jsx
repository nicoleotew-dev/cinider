import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const STATUS_TEXT = { checking: "Checking…", working: "Working", offline: "Offline" };
const STATUS_STYLE = {
  checking: "bg-white/10 text-white/60",
  working: "bg-emerald-500/20 text-emerald-300",
  offline: "bg-destructive/20 text-destructive",
};

/**
 * Server list down the right edge, laid out like the episode panel. A server is
 * marked working as soon as it answers at all; only one that never answers is
 * marked offline.
 */
export default function ServerPicker({ options, active, urlFor, onPick, onClose }) {
  const [status, setStatus] = useState(() => Object.fromEntries(options.map((option) => [option.id, "checking"])));

  useEffect(() => {
    let cancelled = false;

    const probe = async (option) => {
      const url = urlFor?.(option.id);
      if (!url) return [option.id, "working"];
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      try {
        await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
        return [option.id, "working"];
      } catch {
        return [option.id, "offline"];
      } finally {
        clearTimeout(timer);
      }
    };

    Promise.all(options.map(probe)).then((results) => {
      if (cancelled) return;
      const entries = Object.fromEntries(results);
      const anyWorking = Object.values(entries).some((value) => value === "working");
      // When nothing can be probed (blocked network), trust the list instead of
      // calling every server offline.
      setStatus(anyWorking ? entries : Object.fromEntries(options.map((option) => [option.id, "working"])));
    });

    return () => {
      cancelled = true;
    };
  }, [options, urlFor]);

  useEffect(() => {
    const activeButton = document.querySelector("[data-watch-active-server]");
    activeButton?.focus({ preventScroll: true });
    activeButton?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);

  return (
    <div
      data-tv-open="true"
      data-watch-overlay="true"
      className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <aside
        className="absolute inset-y-2 right-2 flex w-[340px] max-w-[88vw] flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d0a0c]/95 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Servers"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
          <p className="text-[15px] font-black uppercase tracking-[0.14em] text-white/60">Servers</p>
          <button
            onClick={onClose}
            aria-label="Close servers"
            className="grid h-9 w-9 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
          {options.map((option) => {
            const isActive = option.id === active;
            const state = status[option.id] || "checking";
            return (
              <button
                key={option.id}
                data-watch-active-server={isActive ? "true" : undefined}
                onClick={() => onPick(option.id)}
                className={`flex w-full items-center gap-3 px-3 py-3 text-left outline-none transition ${
                  isActive ? "bg-white/15" : "hover:bg-white/[0.06]"
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-white">
                  {option.label}
                </span>
                {isActive && <Check className="h-4 w-4 shrink-0 text-white" />}
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${STATUS_STYLE[state]}`}>
                  {STATUS_TEXT[state]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="border-t border-white/10 px-3 py-2 text-[11.5px] leading-relaxed text-white/40">
          Add your own server in Settings → Player servers.
        </p>
      </aside>
    </div>
  );
}