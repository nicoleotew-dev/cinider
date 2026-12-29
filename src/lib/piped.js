// Kids video source: YouTube content through public Piped instances.
// Each request falls through the instance list until one answers.

const INSTANCES = [
  "https://pipedapi.kavin.rocks",
  "https://pipedapi.adminforge.de",
  "https://api.piped.private.coffee",
  "https://pipedapi.reallyaweso.me",
];

async function piped(path) {
  let lastError;
  for (const base of INSTANCES) {
    try {
      const response = await fetch(`${base}${path}`);
      if (!response.ok) throw new Error(`Piped ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("Kids videos are unavailable");
}

const normalize = (item) => ({
  id: (item.url || "").split("v=")[1],
  title: item.title,
  thumbnail: item.thumbnail,
  uploader: item.uploaderName,
  duration: item.duration,
});

/** Search YouTube through Piped, keeping only playable videos. */
export async function searchKidsVideos(query) {
  const data = await piped(`/search?q=${encodeURIComponent(query)}&filter=videos`);
  return (data.items || [])
    .filter((item) => item.type === "stream" && item.duration > 0)
    .map(normalize)
    .filter((item) => item.id)
    .slice(0, 18);
}

/** Resolve one video to a playable HLS or progressive URL. */
export async function getVideoStream(id) {
  const data = await piped(`/streams/${id}`);
  const muxed = (data.videoStreams || [])
    .filter((stream) => !stream.videoOnly)
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
  return {
    title: data.title,
    hls: data.hls || null,
    url: muxed[0]?.url || null,
  };
}

/** 1:02:03 / 4:21 for video cards. */
export function formatDuration(seconds = 0) {
  const total = Number(seconds) || 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}