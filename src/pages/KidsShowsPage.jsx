import { Link } from "react-router-dom";
import { ChevronRight, Tv } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import InfiniteCatalog from "@/components/catalog/InfiniteCatalog";

/** Kids shows: an endless family-safe series catalogue. */
export default function KidsShowsPage() {
  return (
    <AppLayout>
      <SEO title="Kids Shows — Cinider" description="Family-safe cartoons and kids series on Cinider." />

      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
          <Tv className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-[19px] font-black tracking-tight text-foreground md:text-[24px]">Kids Shows</h1>
          <p className="text-[11.5px] text-muted-foreground">Cartoons and series picked for kids</p>
        </div>
        <Link
          to="/providers"
          className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-4 text-[12.5px] font-semibold text-foreground transition hover:bg-foreground/20"
        >
          Watch by provider <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <InfiniteCatalog kind="tv" />
    </AppLayout>
  );
}