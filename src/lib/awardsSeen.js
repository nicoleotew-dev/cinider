import { useEffect, useState } from "react";
import { readActivity } from "@/lib/activity";
import { earnedAwards } from "@/lib/cinemaStats";
import { PROFILES_EVENT, profileScopedKey } from "@/lib/profiles";

const KEY = "cinider:awards:seen";
const EVT = "cinider:awards:seen";

const seenKey = () => profileScopedKey(KEY);

export const readSeenAwards = () => {
  try {
    const raw = localStorage.getItem(seenKey());
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Marks every earned badge as seen, so the awards row stops glowing. */
export const markAwardsSeen = (ids) => {
  try {
    localStorage.setItem(seenKey(), JSON.stringify([...new Set(ids)]));
    window.dispatchEvent(new Event(EVT));
  } catch {
    /* storage unavailable */
  }
};

/** How many badges have been earned since the viewer last opened My Awards. */
export function useUnseenAwards() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const compute = () => {
      const earned = earnedAwards(readActivity())
        .filter((award) => award.earned)
        .map((award) => award.id);
      const seen = readSeenAwards();
      setCount(earned.filter((id) => !seen.includes(id)).length);
    };
    compute();
    window.addEventListener("cinider:activity", compute);
    window.addEventListener(EVT, compute);
    window.addEventListener(PROFILES_EVENT, compute);
    window.addEventListener("focus", compute);
    return () => {
      window.removeEventListener("cinider:activity", compute);
      window.removeEventListener(EVT, compute);
      window.removeEventListener(PROFILES_EVENT, compute);
      window.removeEventListener("focus", compute);
    };
  }, []);

  return count;
}