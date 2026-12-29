import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import TmdbCard from "./TmdbCard";
import { useT } from "@/lib/i18n";

const TmdbRow = ({ title, items, isLoading, type, viewAll, ranked, subtitle }) => {
  const scroller = useRef(null);
  const t = useT();

  if (!isLoading && (!items || items.length === 0)) return null;

  const scrollBy = (direction) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="mb-4 md:mb-5">
      <div className="mb-2 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-foreground md:text-[22px]">{t(title)}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{t(subtitle)}</p>}
        </div>
        <div className="flex items-center gap-2">
          {viewAll && (
            <Link to={viewAll} className="hidden text-xs font-semibold text-muted-foreground transition hover:text-foreground sm:block">
              {t("View all")}
            </Link>
          )}
          <button
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="hidden h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-foreground transition hover:bg-white/15 md:grid"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="hidden h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-foreground transition hover:bg-white/15 md:grid"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={scroller} className="-my-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-2 py-2 scrollbar-hide md:gap-2.5">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-[104px] flex-shrink-0 animate-pulse rounded-xl bg-card sm:w-[116px] md:w-[128px] lg:w-[136px]" />
            ))
          : items.slice(0, 20).map((item, idx) => (
              <TmdbCard
                key={`${item.id}-${item.media_type ?? type}`}
                item={item}
                type={type}
                rank={ranked ? idx + 1 : undefined}
              />
            ))}
      </div>
    </section>
  );
};

export default TmdbRow;