import { useEffect, useState } from "react";
import { img, networkLogo } from "@/lib/tmdb";

/** Provider squares across the top: official logos, scroll sideways, tap to pick. */
export default function ProviderBar({ providers, active, onSelect, logoUrls = {} }) {
  const [logos, setLogos] = useState({});

  useEffect(() => {
    let alive = true;
    providers.forEach((provider) => {
      if (!provider.network) return;
      networkLogo(provider.network)
        .then((path) => {
          if (alive && path) setLogos((prev) => ({ ...prev, [provider.id]: img(path, "w300") }));
        })
        .catch(() => {});
    });
    return () => {
      alive = false;
    };
  }, [providers]);

  return (
    <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
      {providers.map((provider) => {
        const isActive = active.id === provider.id;
        const logo = logoUrls[provider.id] || logos[provider.id];
        return (
          <button
            key={provider.id}
            onClick={() => onSelect(provider)}
            className={`flex h-24 w-40 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl px-3 py-2.5 outline-none transition focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? "bg-primary/15 ring-2 ring-primary"
                : "bg-foreground/[0.06] hover:bg-foreground/[0.12]"
            }`}
          >
            {logo ? (
              <span className="grid h-12 w-full place-items-center rounded-lg bg-white px-2 py-1.5">
                <img src={logo} alt={provider.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </span>
            ) : (
              <span className="text-[15px] font-black leading-tight text-foreground">{provider.name}</span>
            )}
            <span className={`text-[10px] font-black uppercase tracking-[0.14em] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              {provider.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}