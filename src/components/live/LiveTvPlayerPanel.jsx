import { useEffect, useRef } from "react";
import {
  ChevronLeft, ChevronRight, Heart, Maximize2, RotateCw, Volume2, VolumeX, X,
} from "lucide-react";
import LivePlayer from "@/components/live/LivePlayer";
import { isLiked, toggleLike } from "@/lib/livePrefs";

const Ctrl = ({ onClick, label, active, children }) => (
  <button
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`grid h-8 w-8 shrink-0 place-items-center rounded-md bg-transparent outline-none transition focus-visible:ring-2 focus-visible:ring-primary ${
      active ? "text-primary hover:bg-primary/15" : "text-foreground/70 hover:bg-foreground/[0.1] hover:text-foreground"
    }`}
  >
    {children}
  </button>
);

/** Live TV section three: a small player for the selected channel. */
export default function LiveTvPlayerPanel({ channel, onClose, onNext, onPrev, onRetry, muted, onMutedChange, reload = 0 }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "ArrowRight") onNext();
      if (event.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext, onPrev]);

  const fullscreen = () => {
    const el = panelRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <section ref={panelRef} className="overflow-hidden rounded-xl border border-border bg-foreground/[0.03]">
      <div className="flex items-center gap-2 px-2 py-1.5">
        <span className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase tracking-[0.14em] text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Live
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-bold text-foreground">{channel.name}</p>
        </div>
        <Ctrl onClick={onClose} label="Close player">
          <X className="h-4 w-4" />
        </Ctrl>
      </div>

      <div className="relative aspect-video w-full bg-black">
        <LivePlayer
          channel={channel}
          onNext={onNext}
          hideBar
          reloadSignal={reload}
          muted={muted}
          onMutedChange={onMutedChange}
        />
      </div>

      <div className="flex items-center justify-between gap-1 border-t border-border px-1.5 py-1">
        <div className="flex items-center gap-0.5">
          <Ctrl onClick={() => onMutedChange(!muted)} label={muted ? "Unmute" : "Mute"} active={!muted}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Ctrl>
          <Ctrl onClick={() => toggleLike(channel.id)} label="Like" active={isLiked(channel.id)}>
            <Heart className={`h-4 w-4 ${isLiked(channel.id) ? "fill-current" : ""}`} />
          </Ctrl>
          <Ctrl onClick={onRetry} label="Reload channel">
            <RotateCw className="h-4 w-4" />
          </Ctrl>
        </div>

        <div className="flex items-center gap-0.5">
          <Ctrl onClick={onPrev} label="Previous channel">
            <ChevronLeft className="h-4 w-4" />
          </Ctrl>
          <Ctrl onClick={onNext} label="Next channel">
            <ChevronRight className="h-4 w-4" />
          </Ctrl>
          <Ctrl onClick={fullscreen} label="Full screen">
            <Maximize2 className="h-4 w-4" />
          </Ctrl>
        </div>
      </div>

      <p className="truncate border-t border-border px-2 py-1 text-[10px] text-muted-foreground">
        CH {channel.number} · {channel.group || "Live"}
      </p>
    </section>
  );
}