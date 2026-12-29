import { useEffect, useRef, useState } from "react";

export const TV_EXIT_EVENT = "cinider:tv-exit-dialog";

export function openTvExitDialog() {
  window.dispatchEvent(new CustomEvent(TV_EXIT_EVENT));
}

export default function TvExitDialog() {
  const [open, setOpen] = useState(false);
  const stayRef = useRef(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(TV_EXIT_EVENT, show);
    return () => window.removeEventListener(TV_EXIT_EVENT, show);
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => stayRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" || event.key === "Backspace") {
        event.preventEvent?.();
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const exitApp = () => {
    try {
      window.Android?.exitApp?.();
      window.Capacitor?.Plugins?.App?.exitApp?.();
    } catch {
      /* Native exit is unavailable outside an Android wrapper. */
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-title"
      aria-describedby="exit-message"
      data-tv-dialog="exit"
      data-tv-open="true"
      className="fixed inset-0 z-[10000] grid place-items-center bg-black/75 px-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-[520px] rounded-2xl border border-white/15 bg-[#151015] p-6 shadow-2xl sm:p-8">
        <h2 id="exit-title" className="text-2xl font-black text-white sm:text-3xl">Leaving Cinider?</h2>
        <p id="exit-message" className="mt-3 text-base leading-relaxed text-white/70">Are you sure you want to exit Cinider?</p>
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button
            ref={stayRef}
            type="button"
            onClick={() => setOpen(false)}
            className="tv-focus rounded-xl bg-white px-5 py-3 text-base font-bold text-black outline-none"
          >
            No, stay
          </button>
          <button
            type="button"
            onClick={exitApp}
            className="tv-focus rounded-xl border border-primary/60 bg-primary px-5 py-3 text-base font-bold text-primary-foreground outline-none"
          >
            Yes, exit
          </button>
        </div>
      </div>
    </div>
  );
}
