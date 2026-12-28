import { Globe2, LayoutList } from "lucide-react";

const Bar = ({ label, count, active, onClick }) => (
  <button
    onClick={onClick}
    className={`relative flex w-full items-center gap-1.5 rounded-md px-2 py-[7px] text-left text-[12px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-primary ${
      active
        ? "bg-primary/15 text-foreground"
        : "text-foreground/70 hover:bg-foreground/[0.07] hover:text-foreground"
    }`}
  >
    {active && <span className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-primary" />}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {count !== undefined && (
      <span className={`shrink-0 text-[10px] font-bold ${active ? "text-primary" : "text-muted-foreground"}`}>{count}</span>
    )}
  </button>
);

/** Live TV section one: categories and countries side by side, as bars. */
export default function LiveTvFilters({ types, activeType, onType, countries, activeCountry, onCountry }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <section>
        <p className="mb-1 flex items-center gap-1 px-1 text-[10px] font-black uppercase tracking-[0.14em] text-primary">
          <LayoutList className="h-3 w-3" /> Type
        </p>
        <div className="flex max-h-[calc(100vh-9rem)] flex-col gap-0.5 overflow-y-auto scrollbar-hide">
          {types.map((item) => (
            <Bar
              key={item.label}
              label={item.label}
              count={item.count}
              active={activeType === item.label}
              onClick={() => onType(item.label)}
            />
          ))}
        </div>
      </section>

      <section>
        <p className="mb-1 flex items-center gap-1 px-1 text-[10px] font-black uppercase tracking-[0.14em] text-primary">
          <Globe2 className="h-3 w-3" /> Country
        </p>
        <div className="flex max-h-[calc(100vh-9rem)] flex-col gap-0.5 overflow-y-auto scrollbar-hide">
          <Bar label="All" active={!activeCountry} onClick={() => onCountry("")} />
          {countries.map((item) => (
            <Bar
              key={item.code}
              label={item.label}
              count={item.count}
              active={activeCountry === item.code}
              onClick={() => onCountry(item.code)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export const LIVE_TYPES = ["All", ...["Sports", "News", "Movies", "Series", "Kids", "Music", "Documentary", "Entertainment"]];