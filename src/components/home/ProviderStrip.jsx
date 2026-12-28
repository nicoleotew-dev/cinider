import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { ADULT_PROVIDERS, KIDS_PROVIDERS, img, networkLogo, watchProviderLogos } from "@/lib/tmdb";
import { isKidsMode } from "@/lib/profiles";

/** "Watch by provider" strip: provider logos that open the full provider page. */
export default function ProviderStrip() {
  const kids = isKidsMode();
  const providers = kids ? KIDS_PROVIDERS : ADULT_PROVIDERS;

  const { data: watchLogos = {} } = useQuery({
    queryKey: ["watch-provider-logos"],
    queryFn: watchProviderLogos,
    enabled: !kids,
    staleTime: 1000 * 60 * 60 * 6,
  });

  const { data: networkLogos = {} } = useQuery({
    queryKey: ["kids-network-logos"],
    queryFn: async () => {
      const entries = await Promise.all(
        KIDS_PROVIDERS.map(async (provider) => [provider.id, await networkLogo(provider.network)]),
      );
      return Object.fromEntries(entries.filter(([, path]) => path));
    },
    enabled: kids,
    staleTime: 1000 * 60 * 60 * 6,
  });

  return (
    <section className="mb-6 md:mb-9">
      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 className="text-[17px] font-bold tracking-tight text-foreground md:text-[22px]">Watch by provider</h2>
        <Link
          to="/providers"
          className="flex items-center gap-1 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          See all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
        {providers.map((provider) => {
          const logo = kids
            ? img(networkLogos[provider.id], "w300")
            : watchLogos[provider.watchId]
              ? img(watchLogos[provider.watchId], "w300")
              : "";
          return (
            <Link
              key={provider.id}
              to="/providers"
              className="flex w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-2 outline-none transition hover:border-primary/50 hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid h-9 w-full place-items-center rounded-md bg-white px-1.5 py-1">
                {logo ? (
                  <img src={logo} alt={provider.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="truncate text-[10px] font-black text-black">{provider.name}</span>
                )}
              </span>
              <span className="w-full truncate text-center text-[10px] font-semibold text-muted-foreground">
                {provider.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}