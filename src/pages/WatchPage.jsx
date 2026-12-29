import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronUp } from "lucide-react";
import SEO from "@/components/SEO";
import PlayerBar from "@/components/watch/PlayerBar";
import PlayerLoading from "@/components/watch/PlayerLoading";
import ServerPicker from "@/components/watch/ServerPicker";
import EpisodesPanel from "@/components/watch/EpisodesPanel";
import { tmdb, img } from "@/lib/tmdb";
import {
  ANIME_SOURCE, PLAYER_SOURCE_OPTIONS, DEFAULT_PLAYER_SOURCE, getEmbedUrl, getPlayerSourceOptions,
  isAnimeTitle, isRedirectBlockOn, setRedirectBlock,
} from "@/lib/playerServers";
import { applyVolume } from "@/lib/tvRemote";
import { getHistory, recordHistory, getResume } from "@/lib/history";
import { markWatched } from "@/lib/activity";

const SOURCE_KEY = "cinider:watch:source";

const readSource = () => {
  try {
    return window.localStorage.getItem(SOURCE_KEY) || DEFAULT_PLAYER_SOURCE;
  } catch {
    return DEFAULT_PLAYER_SOURCE;
  }
};

/** Player pop-up: /watch/movie/:id and /watch/tv/:id/:season/:episode */
export default function WatchPage() {
  const params = useParams();
  const navigate = useNavigate();
  const mediaType = params.type === "tv" ? "tv" : "movie";
  const id = params.id;
  const [season, setSeason] = useState(Number(params.season) || 1);
  const [episode, setEpisode] = useState(Number(params.episode) || 1);
  const [source, setSource] = useState(readSource);
  const [reloadKey, setReloadKey] = useState(0);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [barOpen, setBarOpen] = useState(true);
  const [protectedMode, setProtectedMode] = useState(isRedirectBlockOn);
  const [serverMenu, setServerMenu] = useState(false);
  const [serverOptions, setServerOptions] = useState(getPlayerSourceOptions);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [watchedEpisodes, setWatchedEpisodes] = useState([]);
  const [trustedEmbed, setTrustedEmbed] = useState("");
  const shellRef = useRef(null);

  useEffect(() => {
    const seek = (event) => {
      const iframe = document.querySelector(".bb-watch-stage iframe");
      iframe?.contentWindow?.postMessage({ ciniderSeek: event.detail?.delta }, "*");
    };
    window.addEventListener("cinider:player-seek", seek);
    return () => window.removeEventListener("cinider:player-seek", seek);
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    onChange();
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const toggleFullscreen = () => {
    const el = shellRef.current;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        Promise.resolve(exit?.call(document)).catch(() => {});
      } else {
        const request = el?.requestFullscreen || el?.webkitRequestFullscreen;
        Promise.resolve(request?.call(el)).catch(() => {});
      }
    } catch {
      /* the browser refused the request */
    }
  };

  useEffect(() => {
    setSeason(Number(params.season) || 1);
    setEpisode(Number(params.episode) || 1);
  }, [params.season, params.episode, id]);

  useEffect(() => {
    // Cinanime is picked automatically for anime, so it never becomes the
    // saved default for everything else.
    if (source === ANIME_SOURCE) return;
    try {
      window.localStorage.setItem(SOURCE_KEY, source);
    } catch {
      /* storage unavailable */
    }
  }, [source]);

  useEffect(() => {
    applyVolume();
  }, [reloadKey, source]);

  // Opening a title goes straight to full screen. The browser only allows it
  // from a gesture, so the first tap or key press retries it once.
  useEffect(() => {
    const goFullscreen = () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const el = shellRef.current;
      if (!el) return;
      try {
        const request = el.requestFullscreen || el.webkitRequestFullscreen;
        Promise.resolve(request?.call(el)).catch(() => {});
      } catch {
        /* the browser refused — the full-screen button still works */
      }
    };
    goFullscreen();
    const events = ["pointerdown", "keydown", "touchstart"];
    events.forEach((name) => document.addEventListener(name, goFullscreen, { once: true, capture: true }));
    return () => events.forEach((name) => document.removeEventListener(name, goFullscreen, true));
  }, []);

  const { data } = useQuery({
    queryKey: ["tmdb", mediaType, id],
    queryFn: () => tmdb(`/${mediaType}/${id}`),
    enabled: !!id,
  });

  // Anime opens on Cinanime (anigato.lol) instead of the saved default server.
  useEffect(() => {
    if (!data || !isAnimeTitle(data)) return;
    setSource(ANIME_SOURCE);
    setReloadKey(0);
  }, [data]);

  const { data: seasonData } = useQuery({
    queryKey: ["tmdb", "tv", id, "season", season],
    queryFn: () => tmdb(`/tv/${id}/season/${season}`),
    enabled: mediaType === "tv" && !!id,
  });

  useEffect(() => {
    if (!data) return;
    const resume = getResume(id, mediaType);
    const alreadyAt = resume && resume.season === season && resume.episode === episode;
    recordHistory({
      id: data.id,
      type: mediaType,
      title: data.title || data.name,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      season: mediaType === "tv" ? season : undefined,
      episode: mediaType === "tv" ? episode : undefined,
      progress: alreadyAt ? resume.progress : 5,
    });
    markWatched(data, mediaType, mediaType === "tv" ? { season, episode } : {});
  }, [data, id, mediaType, season, episode]);

  // Episodes already opened for this season are marked as watched in the list.
  useEffect(() => {
    if (mediaType !== "tv") {
      setWatchedEpisodes([]);
      return;
    }
    const seen = getHistory()
      .filter((item) => String(item.id) === String(id) && item.type === "tv" && item.season === season)
      .map((item) => item.episode);
    setWatchedEpisodes(seen);
  }, [id, mediaType, season, episode]);

  const baseEmbed = useMemo(
    () => (id ? getEmbedUrl(source, mediaType, id, season, episode, reloadKey) : ""),
    [source, mediaType, id, season, episode, reloadKey],
  );

  // Autoplay is allowed on the frame; muting just asks the player to start muted.
  const embedUrl = useMemo(() => {
    if (!baseEmbed) return "";
    if (!muted) return baseEmbed;
    return `${baseEmbed}${baseEmbed.includes("?") ? "&" : "?"}mute=1`;
  }, [baseEmbed, muted]);

  useLayoutEffect(() => {
    if (!embedUrl) {
      setTrustedEmbed("");
      return undefined;
    }

    const bridge = typeof window !== "undefined" ? window.Android : null;
    const token = typeof window !== "undefined" ? window.__ciniderNativeToken : null;
    if (!bridge?.setPlayerHost || !token) {
      setTrustedEmbed(bridge?.setPlayerHost ? "" : embedUrl);
      return undefined;
    }

    let host;
    try {
      host = new URL(embedUrl).hostname;
    } catch {
      setTrustedEmbed("");
      return undefined;
    }

    bridge.setPlayerHost(host, token);
    setTrustedEmbed(embedUrl);
    return () => bridge.clearPlayerHost?.(token);
  }, [embedUrl]);

  // The loader runs until the embed answers — no failure message.
  useEffect(() => {
    if (embedUrl) setLoading(true);
  }, [embedUrl]);

  const urlFor = useCallback(
    (serverId) => getEmbedUrl(serverId, mediaType, id, season, episode, 0),
    [mediaType, id, season, episode],
  );

  const title = data?.title || data?.name || "Watch";
  const backdrop = img(data?.backdrop_path, "w1280");
  const episodes = seasonData?.episodes || [];
  const seasons = (data?.seasons || []).filter((s) => s.season_number > 0);
  const detailPath = mediaType === "tv" ? `/tv/${id}` : `/movie/${id}`;
  const isSeries = mediaType === "tv";
  const serverLabel = serverOptions.find((option) => option.id === source)?.label || "This server";

  const episodeIndex = episodes.findIndex((ep) => ep.episode_number === episode);
  const nextEpisode = episodes[episodeIndex + 1];
  const prevEpisode = episodes[episodeIndex - 1];
  const nextSeason = seasons.find((s) => s.season_number === season + 1);
  const previousSeason = seasons.find((s) => s.season_number === season - 1);

  const close = () => navigate(detailPath);

  const closeEpisodes = useCallback(() => {
    setShowEpisodes(false);
    requestAnimationFrame(() => document.querySelector('button[aria-label="Episodes"]')?.focus());
  }, []);

  const closeServers = useCallback(() => {
    setServerMenu(false);
    requestAnimationFrame(() => document.querySelector('button[aria-label="Servers"]')?.focus());
  }, []);

  const changeServer = (nextId) => {
    setSource(nextId);
    // Retry count also picks the mirror host, so a new server starts fresh.
    setReloadKey(0);
  };

  const goNextEpisode = () => {
    if (nextEpisode) setEpisode(nextEpisode.episode_number);
    else if (nextSeason) {
      setSeason(nextSeason.season_number);
      setEpisode(1);
    }
  };

  const goPreviousEpisode = () => {
    if (prevEpisode) setEpisode(prevEpisode.episode_number);
    else if (previousSeason) {
      setSeason(previousSeason.season_number);
      setEpisode(Math.max(1, previousSeason.episode_count || 1));
    }
  };

  // "Next" follows the series, or replays the title for a movie.
  const goNext = () => {
    if (isSeries && (nextEpisode || nextSeason)) goNextEpisode();
    else setReloadKey((value) => value + 1);
  };

  const toggleProtection = () => {
    setProtectedMode(setRedirectBlock(!protectedMode));
    setReloadKey((value) => value + 1);
  };

  const pickEpisode = (number) => {
    setEpisode(number);
    setShowEpisodes(false);
  };

  useEffect(() => {
    const closeTopOverlay = () => {
      if (serverMenu) closeServers();
      else if (showEpisodes) closeEpisodes();
    };
    window.addEventListener("cinider:close-top-overlay", closeTopOverlay);
    return () => window.removeEventListener("cinider:close-top-overlay", closeTopOverlay);
  }, [closeEpisodes, closeServers, serverMenu, showEpisodes]);

  useEffect(() => {
    const updateServerOptions = () => setServerOptions(getPlayerSourceOptions());
    window.addEventListener("cinider:player-servers:changed", updateServerOptions);
    return () => window.removeEventListener("cinider:player-servers:changed", updateServerOptions);
  }, []);

  useEffect(() => {
    if (!barOpen) return undefined;
    const frame = requestAnimationFrame(() => {
      document.querySelector('[data-tv-initial-focus="true"]')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [barOpen, mediaType]);

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-black">
      <SEO
        title={`${title} — Watch on Cinider`}
        description={data?.overview ? data.overview.slice(0, 155) : `Stream ${title} free on Cinider.`}
        image={backdrop || undefined}
      />

      <div
        ref={shellRef}
        className="bb-watch-shell relative flex w-full flex-1 flex-col overflow-hidden bg-black"
      >
        <div
          className="bb-watch-stage relative min-h-0 w-full flex-1 bg-black"
          onClick={() => !barOpen && setBarOpen(true)}
        >
          {embedUrl && trustedEmbed === embedUrl && (
            <iframe
              key={`${source}-${reloadKey}-${season}-${episode}-${protectedMode}-${muted}`}
              src={embedUrl}
              title={title}
              className="absolute inset-0 h-full w-full"
              sandbox={protectedMode ? "allow-scripts allow-same-origin allow-forms allow-presentation" : undefined}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="origin"
              tabIndex={0}
              onLoad={() => setLoading(false)}
            />
          )}

          {loading && <PlayerLoading serverLabel={serverLabel} onServers={() => setServerMenu(true)} />}

        </div>

        {!barOpen && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center">
            <button
              onClick={() => setBarOpen(true)}
              aria-label="Show controls"
              title="Show controls"
              data-tv-initial-focus="true"
              className="grid h-9 w-32 place-items-center rounded-t-lg bg-transparent text-white/60 outline-none transition hover:text-white focus-visible:text-white"
            >
              <ChevronUp className="h-6 w-6" />
            </button>
          </div>
        )}

        {barOpen && (
          <PlayerBar
            badge={isSeries ? `S${season}·E${episode}` : "MOVIE"}
            title={title}
            previousLabel="Previous episode"
            onPrevious={goPreviousEpisode}
            showPrevious={isSeries && Boolean(prevEpisode || previousSeason)}
            nextLabel={isSeries ? "Next episode" : "Next"}
            onNext={goNext}
            onFullscreen={toggleFullscreen}
            isFullscreen={isFullscreen}
            onServers={() => setServerMenu(true)}
            showNext={isSeries}
            showEpisodes={isSeries}
            onEpisodes={() => setShowEpisodes(true)}
            onSandbox={toggleProtection}
            sandboxOn={protectedMode}
            onHide={() => {
              setBarOpen(false);
              requestAnimationFrame(() => {
                const player = document.querySelector(".bb-watch-stage iframe");
                player?.focus();
                player?.contentWindow?.focus();
              });
            }}
            onClose={close}
          />
        )}

        {showEpisodes && isSeries && (
          <EpisodesPanel
            seasons={seasons}
            season={season}
            episodes={episodes}
            episode={episode}
            watched={watchedEpisodes}
            onSeason={(number) => {
              setSeason(number);
              setEpisode(1);
            }}
            onEpisode={pickEpisode}
            onClose={closeEpisodes}
          />
        )}

        {/* Inside the player shell so it stays visible in real full screen. */}
        {serverMenu && (
          <ServerPicker
            options={serverOptions}
            active={source}
            urlFor={urlFor}
            onPick={(nextId) => {
              changeServer(nextId);
              setServerMenu(false);
            }}
            onClose={closeServers}
          />
        )}
      </div>
    </div>
  );
}