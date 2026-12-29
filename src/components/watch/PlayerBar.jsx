import { Lock, LockOpen, Maximize, Minimize, Server, SkipBack, SkipForward, X, EyeOff, List } from "lucide-react";

const BarButton = ({ onClick, label, active, initialFocus, children }) => (
  <button
    onClick={onClick}
    aria-label={label}
    title={label}
    data-tv-initial-focus={initialFocus ? "true" : undefined}
    className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-3.5 text-[14.5px] font-bold outline-none transition focus-visible:ring-2 focus-visible:ring-primary [&_svg]:h-[21px] [&_svg]:w-[21px] ${
      active
        ? "bg-white text-black hover:bg-white/85"
        : "bg-black/70 text-white ring-1 ring-white/15 hover:bg-black"
    }`}
  >
    {children}
  </button>
);

/** Player control bar — TV-sized tinted buttons: next, full screen, servers, sandbox, hide. */
export default function PlayerBar({
  badge, title, previousLabel, onPrevious, showPrevious = false, nextLabel, onNext,
  onFullscreen, isFullscreen,
  onServers, showNext = true, onEpisodes, showEpisodes = false, onSandbox, sandboxOn, onHide, onClose,
}) {
  return (
    <div data-player-controls="true" className="flex items-center gap-2 overflow-x-auto bg-transparent px-2 py-2 scrollbar-hide">
      <span className="shrink-0 rounded bg-white/10 px-2.5 py-1 text-[11.5px] font-black tracking-wide text-white">
        {badge}
      </span>
      <p className="min-w-0 shrink truncate text-[15px] font-bold text-foreground">{title}</p>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {showPrevious && (
          <BarButton onClick={onPrevious} label={previousLabel}>
            <SkipBack /> {previousLabel}
          </BarButton>
        )}

        {showNext && (
          <BarButton onClick={onNext} label={nextLabel} initialFocus>
            <SkipForward /> {nextLabel}
          </BarButton>
        )}

        {showEpisodes && (
          <BarButton onClick={onEpisodes} label="Episodes">
            <List /> Episodes
          </BarButton>
        )}

        <BarButton onClick={onFullscreen} label={isFullscreen ? "Exit full screen" : "Full screen"} active={isFullscreen}>
          {isFullscreen ? <Minimize /> : <Maximize />}
          <span className="hidden sm:inline">Full screen</span>
        </BarButton>

        <BarButton onClick={onServers} label="Servers">
          <Server /> Servers
        </BarButton>

        <BarButton onClick={onSandbox} label={sandboxOn ? "Sandbox is on" : "Sandbox is off"} active={sandboxOn}>
          {sandboxOn ? <Lock /> : <LockOpen />} Sandbox
        </BarButton>

        <BarButton onClick={onHide} label="Hide menu" initialFocus={!showNext}>
          <EyeOff /> <span className="hidden sm:inline">Hide</span>
        </BarButton>

        <BarButton onClick={onClose} label="Close player">
          <X />
        </BarButton>
      </div>
    </div>
  );
}