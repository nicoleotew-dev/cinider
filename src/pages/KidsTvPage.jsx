import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, Youtube } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import PipedVideoRow from "@/components/kids/PipedVideoRow";
import PipedPlayer from "@/components/kids/PipedPlayer";
import { searchKidsVideos } from "@/lib/piped";

const SHELVES = [
  { title: "PAW Patrol", query: "PAW Patrol full episodes" },
  { title: "Peppa Pig", query: "Peppa Pig full episodes" },
  { title: "Bluey", query: "Bluey full episodes" },
  { title: "Cocomelon", query: "Cocomelon nursery rhymes" },
  { title: "SpongeBob", query: "SpongeBob SquarePants episodes" },
  { title: "Sesame Street", query: "Sesame Street episodes" },
];

const opts = { staleTime: 1000 * 60 * 30, gcTime: 1000 * 60 * 60 * 3, retry: 0 };

/**
 * Kids replacement for Live TV: YouTube videos (through Piped) instead of
 * open channel streams, so nothing unvetted can be zapped into.
 */
export default function KidsTvPage() {
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState(null);

  const shelves = useQuery({
    queryKey: ["piped", "kids-shelves"],
    queryFn: async () => {
      const settled = await Promise.allSettled(SHELVES.map((shelf) => searchKidsVideos(shelf.query)));
      return settled
        .map((result, index) => ({ ...SHELVES[index], videos: result.status === "fulfilled" ? result.value : [] }))
        .filter((shelf) => shelf.videos.length > 0);
    },
    ...opts,
  });

  const results = useQuery({
    queryKey: ["piped", "search", query],
    queryFn: () => searchKidsVideos(query),
    enabled: query.length > 1,
    ...opts,
  });

  const submit = (event) => {
    event.preventDefault();
    setQuery(term.trim());
  };

  return (
    <AppLayout>
      <SEO
        title="YouTube Kids – Videos for Kids on Cinider"
        description="Safe kids videos from YouTube — cartoons, songs and full episodes, on Cinider."
      />

      <header className="mb-4 flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
            <Youtube className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[19px] font-black tracking-tight text-foreground md:text-[24px]">YouTube Kids</h1>
            <p className="text-[11.5px] text-muted-foreground">Cartoons, songs and full episodes</p>
          </div>
        </div>

        <form onSubmit={submit} className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search kids videos"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.06] pl-10 pr-4 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
          />
        </form>
      </header>

      {query.length > 1 && (
        <PipedVideoRow
          title={`Results for “${query}”`}
          videos={results.data || []}
          onPlay={setPlaying}
        />
      )}

      {shelves.isLoading && (
        <div className="grid place-items-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      )}

      {shelves.data?.map((shelf) => (
        <PipedVideoRow key={shelf.title} title={shelf.title} videos={shelf.videos} onPlay={setPlaying} />
      ))}

      {shelves.isSuccess && shelves.data.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-10 text-center">
          <p className="text-[14px] font-bold text-foreground">Kids videos are unavailable right now</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Try again in a moment.</p>
        </div>
      )}

      {playing && <PipedPlayer video={playing} onClose={() => setPlaying(null)} />}
    </AppLayout>
  );
}