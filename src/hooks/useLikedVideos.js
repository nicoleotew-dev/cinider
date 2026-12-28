import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "liked_videos";

function getList() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function toggleLike(video) {
  const list = getList();
  const exists = list.some((v) => v.id === video.id);
  const updated = exists ? list.filter((v) => v.id !== video.id) : [video, ...list];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("liked-updated"));
  return !exists;
}

export function isLiked(videoId) {
  return getList().some((v) => v.id === videoId);
}

export function useLikedVideos() {
  const [list, setList] = useState(getList);

  const refresh = useCallback(() => setList(getList()), []);

  useEffect(() => {
    window.addEventListener("liked-updated", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("liked-updated", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  return list;
}