import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { getVideoStream } from "@/lib/piped";

/** Full-screen kids video player. */
export default function PipedPlayer({ video, onClose }) {
  const videoRef = useRef(null);
  const stream = useQuery({
    queryKey: ["piped", "stream", video?.id],
    queryFn: () => getVideoStream(video.id),
    enabled: !!video?.id,
    staleTime: 1000 * 60 * 10,
    retry: 0,
  });

  useEffect(() => {
    const element = videoRef.current;
    const data = stream.data;
    if (!element || !data) return undefined;

    let hls;
    let cancelled = false;

    if (data.hls) {
      import("hls.js").then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          hls = new Hls({ maxBufferLength: 20 });
          hls.loadSource(data.hls);
          hls.attachMedia(element);
          hls.on(Hls.Events.MANIFEST_PARSED, () => element.play().catch(() => {}));
        } else {
          element.src = data.hls;
        }
      });
    } else if (data.url) {
      element.src = data.url;
      element.play().catch(() => {});
    }

    return () => {
      cancelled = true;
      if (hls) hls.destroy();
    };
  }, [stream.data]);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black">
      <div className="flex items-center gap-3 px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-white">{video?.title}</p>
        <button
          onClick={onClose}
          aria-label="Close video"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-white outline-none transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <video ref={videoRef} controls playsInline className="h-full w-full bg-black object-contain" />
        {(stream.isLoading || stream.isError) && (
          <div className="absolute inset-0 grid place-items-center gap-2 bg-black/70 text-center">
            {stream.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            ) : (
              <p className="max-w-xs px-6 text-[12.5px] text-white/80">
                This video can’t play right now. Try another one.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}