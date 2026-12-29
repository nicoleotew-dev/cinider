import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import ProviderBar from "@/components/kids/ProviderBar";
import ProviderGrid from "@/components/kids/ProviderGrid";
import { isKidsMode } from "@/lib/profiles";
import { ADULT_PROVIDERS, KIDS_PROVIDERS, img, watchProviderLogos } from "@/lib/tmdb";

/**
 * Watch by provider. Kids profiles browse the kids networks; everyone else
 * browses the streaming services (Netflix, Prime Video, Paramount+ and so on).
 */
export default function ProvidersPage() {
  const kids = isKidsMode();
  const providers = kids ? KIDS_PROVIDERS : ADULT_PROVIDERS;
  const [selectedId, setSelectedId] = useState(null);
  const provider = providers.find((entry) => entry.id === selectedId) || providers[0];

  const { data: logoMap = {} } = useQuery({
    queryKey: ["watch-provider-logos"],
    queryFn: watchProviderLogos,
    enabled: !kids,
    staleTime: 1000 * 60 * 60 * 6,
  });

  const logoUrls = kids
    ? {}
    : Object.fromEntries(
        providers.map((entry) => [entry.id, logoMap[entry.watchId] ? img(logoMap[entry.watchId], "w300") : ""]),
      );

  return (
    <AppLayout>
      <SEO
        title="Watch by provider — Cinider"
        description={
          kids
            ? "Browse kids shows by provider: Nickelodeon, Nicktoons, Nick Jr., Disney, Disney XD and Cartoon Network."
            : "Browse shows by streaming service: Netflix, Prime Video, Disney+, Max, Hulu, Paramount+, Peacock and more."
        }
      />

      <h1 className="mb-3 text-[19px] font-black tracking-tight text-foreground md:text-[24px]">Watch by provider</h1>

      <ProviderBar providers={providers} active={provider} onSelect={(next) => setSelectedId(next.id)} logoUrls={logoUrls} />

      <div className="mt-4">
        <ProviderGrid provider={provider} />
      </div>
    </AppLayout>
  );
}