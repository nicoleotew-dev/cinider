import { useEffect, useRef, useState } from "react";
import { isKidsMode } from "@/lib/profiles";
import { AD_SLOTS_EVENT, isAdSlotOn } from "@/lib/adSlots";

// Adsterra 468x60 banner placement.
const BANNER_KEY = "8623f0138dc61b9eb1200ec653cfc59c";
const BANNER_SRC = "https://bancadeltempoidea.org/22/8623f0138dc61b9eb1200ec653cfc59c";

const BASE_CSS =
  "html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;overflow:hidden;display:flex;align-items:center;justify-content:center}iframe,img{max-width:100%}";

const bannerDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body><script>atOptions=${JSON.stringify({
  key: BANNER_KEY,
  format: "iframe",
  height: 60,
  width: 468,
  params: {},
})}</script><script async data-cfasync="false" src="${BANNER_SRC}"></script></body></html>`;

/**
 * One banner ad slot. Each slot renders in its own frame so that many
 * instances on a page can't collide, and it only loads once it nears the viewport.
 * `slot` is one of AD_SLOTS — the Ads settings section can switch it off.
 */
export default function AdSlot({ className = "", label = "Advertisement", slot }) {
  const holderRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(() => isAdSlotOn(slot));
  const kids = isKidsMode();

  useEffect(() => {
    if (!slot) return undefined;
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

  // Kids profiles stay completely ad-free.
  if (kids || !enabled) return null;

  return (
    <div
      ref={holderRef}
      className={`flex w-full items-center justify-center py-3 ${className}`}
      data-ad-slot={slot || "banner"}
      aria-label={label}
    >
      {visible ? (
        <iframe
          title={label}
          srcDoc={bannerDoc}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          scrolling="no"
          sandbox="allow-scripts allow-forms allow-popups allow-top-navigation-by-user-activation"
          style={{ width: "468px", maxWidth: "100%", height: "60px", border: 0, display: "block" }}
        />
      ) : (
        <div style={{ width: "468px", maxWidth: "100%", height: "60px", opacity: 0 }} aria-hidden="true" />
      )}
    </div>
  );
}