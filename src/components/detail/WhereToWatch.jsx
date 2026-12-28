import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { img, tmdb } from "@/lib/tmdb";

/**
 * "Not on Cinider? Watch it elsewhere" — the streaming services that carry this
 * title, with their official logos and a link to the full offer list.
 */
export default function WhereToWatch({ id, type = "movie" }) {
  const kind = type === "tv" ? "tv" : "movie";
  const { data } = useQuery({
    queryKey: ["watch-providers", kind, id],
    enabled: !!id,
    staleTime: 1000 * 60 * 60 * 6,
    queryFn: () => tmdb(`/${kind}/${id}/watch/providers`),
  });

  const results = data?.results || {};
  const region = results.US || Object.values(results)[0];
  const offers = [...(region?.flatrate || []), ...(region?.free || []), ...(region?.ads || [])]
    .filter((entry, index, all) => all.findIndex((x) => x.provider_id === entry.provider_id) === index)
    .slice(0, 12);

  if (!offers.length) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-1 text-sm font-semibold text-foreground md:text-base">Not on Cinider? Watch on these platforms</h2>
      <p className="mb-3 text-[11.5px] text-muted-foreground">
        Streaming availability for your region — opens the service.
      </p>
      <div className="flex flex-wrap gap-2.5">
        {offers.map((offer) => (
          <a
            key={offer.provider_id}
            href={region?.link || "#"}
            target="_blank"
            rel="noreferrer"
            className="group flex w-[132px] flex-col items-center gap-1.5 rounded-xl bg-foreground/[0.06] px-2 py-2.5 outline-none transition hover:bg-foreground/[0.12] focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="grid h-10 w-full place-items-center rounded-lg bg-white px-1.5 py-1">
              {offer.logo_path ? (
                <img src={img(offer.logo_path, "w300")} alt={offer.provider_name} loading="lazy" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-[10px] font-black text-black">{offer.provider_name}</span>
              )}
            </span>
            <span className="flex w-full items-center justify-center gap-1 truncate text-[10.5px] font-bold text-foreground">
              {offer.provider_name}
              <ExternalLink className="h-2.5 w-2.5 shrink-0 text-muted-foreground" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}