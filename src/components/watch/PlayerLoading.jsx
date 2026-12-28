import { useEffect, useState } from "react";
import { Server } from "lucide-react";

const STAGES = ["Fetching media…", "Loading media…", "Almost there…"];

/** Loading animation while the embed answers. There is no failure screen — a
 *  server that never answers stays here, with the server list one tap away. */
export default function PlayerLoading({ serverLabel, onServers }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const one = setTimeout(() => setStage(1), 3200);
    const two = setTimeout(() => setStage(2), 7200);
    return () => {
      clearTimeout(one);
      clearTimeout(two);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-[#0b0608]/92 px-6">
      <div className="w-full max-w-xs text-center">
        <div className="flex h-12 items-end justify-center gap-1.5">
          {[0, 1, 2, 3, 4].map((bar) => (
            <span key={bar} className="cinider-load-bar h-10 w-2 rounded-full bg-primary/80" />
          ))}
        </div>
        <p className="mt-4 text-[13px] font-semibold text-foreground">{STAGES[stage]}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{serverLabel}</p>
        <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
          <span className="cinider-load-sweep block h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
        </div>
        {onServers && (
          <button
            onClick={onServers}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-bold text-foreground ring-1 ring-white/20 transition hover:bg-white/10"
          >
            <Server className="h-4 w-4" /> Change server
          </button>
        )}
      </div>
    </div>
  );
}