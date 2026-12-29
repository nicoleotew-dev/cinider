import { useQuery } from "@tanstack/react-query";
import { ADULT_PROVIDERS, img, watchProviderLogos } from "@/lib/tmdb";

/** Provider strip across the top of Movies / TV Series — official service logos. */
export default function ProviderTopBar({ value, onChange }) {
  const { data: logoMap = {} } = useQuery({
    queryKey: ["watch-provider-logos"],
    queryFn: watchProviderLogos,
    staleTime: 1000 * 60 * 60 * 6,
  });

  const chip = (isActive) =>
    `flex h-[74px] w-[104px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2 outline-none transition focus-visible:ring-2 focus-visible:ring-primary ${
      isActive ? "bg-primary/15 ring-2 ring-primary" : "bg-foreground/[0.06] hover:bg-foreground/[0.12]"
    }`;

  return (
    <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
      <button onClick={() => onChange(null)} className={chip(!value)} aria-label="All providers">
        <span className="grid h-9 w-full place-items-center rounded-lg bg-foreground/[0.08] text-[13px] font-black uppercase tracking-[0.12em] text-foreground">
          All
        </span>
        <span className={`text-[10px] font-black uppercase tracking-[0.12em] ${!value ? "text-primary" : "text-muted-foreground"}`}>
          Every title
        </span>
      </button>

      {ADULT_PROVIDERS.map((provider) => {
        const isActive = value?.id === provider.id;
        const logo = logoMap[provider.watchId] ? img(logoMap[provider.watchId], "w300") : "";
        return (
          <button key={provider.id} onClick={() => onChange(provider)} className={chip(isActive)} aria-label={provider.name}>
            {logo ? (
              <span className="grid h-9 w-full place-items-center rounded-lg bg-white px-1.5 py-1">
                <img src={logo} alt={provider.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </span>
            ) : (
              <span className="grid h-9 w-full place-items-center rounded-lg bg-foreground/[0.08] px-1 text-[10px] font-black text-foreground">
                {provider.name}
              </span>
            )}
            <span className={`truncate text-[10px] font-black uppercase tracking-[0.12em] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              {provider.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}