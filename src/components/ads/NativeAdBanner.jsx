import { useEffect, useRef, useState } from "react";
import { isKidsMode } from "@/lib/profiles";
import { AD_SLOTS_EVENT, isAdSlotOn } from "@/lib/adSlots";

// Adsterra in-page banner (script + container div), loaded in its own frame.
const NATIVE_KEY = "29db1ce6caa2f2c1aa989f436a12d851";
const NATIVE_SRC = `https://bancadeltempoidea.org/21/${NATIVE_KEY}`;

const BASE_CSS =
  "html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;overflow:hidden;display:flex;align-items:center;justify-content:center}iframe,img{max-width:100%}";

const nativeDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body><script async fetchpriority="high" data-cfasync="false" src="${NATIVE_SRC}"></script><div id="container-${NATIVE_KEY}"></div></body></html>`;

/**
 * Second banner placement. Loads only when it nears the viewport, and stays
 * off for kids profiles and when its slot is switched off in Settings.
 */
export default function NativeAdBanner({ className = "", slot = "page-footer", label = "Advertisement", count = 1 }) {
  const holderRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(() => isAdSlotOn(slot));
  const kids = isKidsMode();

  useEffect(() => {
    const sync = () => setEnabled(isAdSlotOn(slot));
    window.addEventListener(AD_SLOTS_EVENT, sync);
    return () => window.removeEventListener(AD_SLOTS_EVENT, sync);
  }, [slot]);

  useEffect(() => {
    const el = holderRef.current;
    if (!el || visible) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  if (kids || !enabled) return null;

  return (
    <div
      ref={holderRef}
      className={`grid w-full grid-cols-1 items-center gap-3 py-3 sm:grid-cols-2 xl:grid-cols-4 ${className}`}
      data-ad-slot={slot}
      aria-label={label}
    >
      {Array.from({ length: Math.max(1, Math.min(4, count)) }, (_, index) => (
        visible ? (
          <iframe
            key={`${slot}-${index}`}
            title={`${label} ${index + 1}`}
            srcDoc={nativeDoc}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            scrolling="no"
            sandbox="allow-scripts allow-forms allow-popups allow-top-navigation-by-user-activation"
            style={{ width: "100%", height: "100px", border: 0, display: "block" }}
          />
        ) : (
          <div
            key={`${slot}-${index}`}
            style={{ width: "100%", height: "100px", opacity: 0 }}
            aria-hidden="true"
          />
        )
      ))}
    </div>
  );
}