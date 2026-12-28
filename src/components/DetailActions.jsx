import { useEffect, useState } from "react";
import { Bookmark, Check, Heart, Play } from "lucide-react";
import { useMyList, toggleMyList } from "@/hooks/useMyList";
import { isFavourited, isWatched, markWatched, recordWatchlistAdd, toggleFavourite } from "@/lib/activity";

/** Watchlist, favourite and mark-as-watched controls for a movie or series. */
export default function DetailActions({ item, type, episode, trailerKey, onTrailer }) {
  const list = useMyList();
  const mediaType = type || item.media_type || (item.first_air_date ? "tv" : "movie");
  const [liked, setLiked] = useState(false);
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    setLiked(isFavourited(item.id));
    setWatched(isWatched(item.id, mediaType));
  }, [item.id, mediaType]);

  const inList = list.some((entry) => String(entry.id) === String(item.id));

  const addToList = () => {
    const added = toggleMyList({ ...item, media_type: mediaType });
    if (added) recordWatchlistAdd(item, mediaType);
  };

  const like = () => setLiked(toggleFavourite(item, mediaType));

  const markSeen = () => {
    markWatched(item, mediaType, episode ? { season: episode.season, episode: episode.episode } : {});
    setWatched(true);
  };

  const base = "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-semibold transition";
  const on = "bg-primary text-primary-foreground hover:brightness-110";
  const off = "bg-white/10 text-foreground hover:bg-white/20";

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button onClick={addToList} className={`${base} ${inList ? on : off}`}>
        <Bookmark className={`h-4 w-4 ${inList ? "fill-current" : ""}`} /> {inList ? "In watchlist" : "Add to watchlist"}
      </button>
      <button onClick={like} className={`${base} ${liked ? on : off}`}>
        <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} /> {liked ? "Liked" : "Like"}
      </button>
      <button onClick={markSeen} className={`${base} ${watched ? on : off}`}>
        <Check className="h-4 w-4" /> {watched ? "Watched" : "Mark as watched"}
      </button>
      {trailerKey && (
        <button onClick={() => onTrailer?.(trailerKey)} className={`${base} ${off}`}>
          <Play className="h-4 w-4 fill-current" /> Trailer
        </button>
      )}
    </div>
  );
}