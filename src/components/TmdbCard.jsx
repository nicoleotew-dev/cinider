import { Link } from "react-router-dom";
import { Play, Star } from "lucide-react";
import { img } from "@/lib/tmdb";

/** Poster card: title, year and rating always shown below; the poster grows on hover and reveals the synopsis. */
const TmdbCard = ({ item, type, width, fill, rank }) => {
  const mediaType = type || item.media_type || (item.first_air_date ? "tv" : "movie");
  const to = `/${mediaType}/${item.id}`;
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const title = item.title || item.name || "";
  const poster = img(item.poster_path, "w342") || "/placeholder.svg";
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : null;
  const overview = (item.overview || "").trim();

  const sizingClass = fill ? "w-full" : "w-[104px] sm:w-[116px] md:w-[128px] lg:w-[136px]";
  const inlineStyle = !fill && width ? { width, minWidth: width } : undefined;

  return (
    <Link
      to={to}
      title={title}
      className={`group relative flex flex-shrink-0 snap-start flex-col gap-1.5 outline-none transition-transform duration-300 hover:z-30 focus-visible:z-30 focus-visible:scale-[1.06] focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background md:hover:scale-[1.1] ${sizingClass}`}
      style={inlineStyle}
      onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-card ring-1 ring-white/5 transition duration-300 group-hover:shadow-[0_18px_44px_rgba(0,0,0,0.6)] group-hover:ring-primary/70">
        <img
          src={poster}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-2.5 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-white/70">
            {mediaType === "tv" ? "Series" : "Movie"}
            {year && (
              <>
                <span className="text-white/30">•</span>
                {year}
              </>
            )}
          </p>
          {overview && <p className="mt-1 line-clamp-4 text-[10px] leading-snug text-white/70">{overview}</p>}
        </div>

        <span className="absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-black opacity-0 shadow-lg transition duration-300 group-hover:opacity-100">
          <Play className="h-4 w-4 fill-current" />
        </span>
        {rank !== undefined && (
          <span
            className="absolute bottom-1 left-1 text-[52px] font-black leading-none text-black/60"
            style={{ WebkitTextStroke: "2px rgba(255,255,255,0.85)" }}
          >
            {rank}
          </span>
        )}
      </div>

      <div className="min-w-0 px-0.5">
        <p className="truncate text-[11.5px] font-semibold leading-tight text-foreground/90 group-hover:text-foreground">
          {title}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
          {year || "—"}
          {rating && (
            <>
              <span className="text-white/20">•</span>
              <Star className="h-2.5 w-2.5 fill-accent text-accent" />
              <span className="font-semibold text-foreground/80">{rating}</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
};

export default TmdbCard;