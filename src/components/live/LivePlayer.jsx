import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Maximize2, RotateCw, SkipForward, Volume2, VolumeX } from "lucide-react";
import { getMuted, setMuted } from "@/lib/tvRemote";

/** HLS live player with d-pad friendly controls. */
export default function LivePlayer({
  channel,
  onNext,
  reloadSignal = 0,
  hideBar = false,
  muted: mutedProp,
  onMutedChange,
}) {
  const videoRef = useRef(null);
  const shellRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [mutedState, setMutedState] = useState(getMuted());
  const muted = mutedProp === undefined ? mutedState : mutedProp;
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !channel?.url) return undefined;
    setFailed(false);

    if (video.canPlayType("application/vnd.apple.mpegurl") && !Hls.isSupported()) {
      video.src = channel.url;
      video.play().catch(() => {});
      return () => {
        video.removeAttribute("src");
      };
    }
    if (!Hls.isSupported()) {
      setFailed(true);
      return undefined;
    }
    const hls = new Hls({ lowLatencyMode: true, maxBufferLength: 20 });
    hls.loadSource(channel.url);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (data?.fatal) setFailed(true);
    });
    return () => hls.destroy();
  }, [channel, reloadKey, reloadSignal]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const toggleMute = () => {
    const next = !muted;
    if (mutedProp === undefined) setMutedState(next);
    setMuted(next);
    onMutedChange?.(next);
  };

  const fullscreen = () => {
    const el = shellRef.current;
    const request = el?.requestFullscreen || el?.webkitRequestFullscreen;
    request?.call(el);
  };

  return (
    <div ref={shellRef} className="bb-player-shell relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
      <video ref={videoRef} className="h-full w-full" playsInline muted={muted} controls={false} />

      <div className={`absolute inset-x-0 bottom-0 items-center gap-2 bg-gradient-to-t from-black/85 to-transparent p-3 ${hideBar ? "hidden" : "flex"}`}>
        <button onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25">
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button onClick={() => setReloadKey((k) => k + 1)} aria-label="Reload" className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25">
          <RotateCw className="h-4 w-4" />
        </button>
        <span className="truncate text-xs font-semibold text-white/90">{channel?.name}</span>
        <div className="ml-auto flex items-center gap-2">
          {onNext && (
            <button onClick={onNext} aria-label="Next channel" className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25">
              <SkipForward className="h-4 w-4" />
            </button>
          )}
          <button onClick={fullscreen} aria-label="Fullscreen" className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {failed && (
        <div className="absolute inset-0 grid place-items-center bg-black/85 px-6 text-center">
          <div>
            <p className="text-sm font-semibold text-white">This channel is offline or blocked in your region.</p>
            {onNext && (
              <button onClick={onNext} className="mt-3 rounded-full bg-white px-4 py-2 text-xs font-bold text-black">
                Try next channel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}