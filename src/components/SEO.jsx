import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = "https://cinider.lovable.app";
const DEFAULT_IMAGE = `${SITE}/pwa-512x512.png`;

const upsertMeta = (attr, key, content) => {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content || "");
};

const upsertLink = (rel, href) => {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const SEO = ({ title, description = "", image, type = "website", canonicalPath, jsonLd, noindex }) => {
  const loc = useLocation();
  const path = canonicalPath ?? loc.pathname;
  const url = `${SITE}${path}`;
  const safeTitle = title ?? "";
  const fullTitle = safeTitle.length > 60 ? safeTitle.slice(0, 57) + "..." : safeTitle;
  const desc = description.length > 160 ? description.slice(0, 157) + "..." : description;
  const ogImage = image || DEFAULT_IMAGE;

  useEffect(() => {
    document.title = fullTitle;
    upsertMeta("name", "description", desc);
    upsertMeta("name", "robots", noindex ? "noindex" : "index, follow");
    upsertLink("canonical", url);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:image", ogImage);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);
    upsertMeta("name", "twitter:url", url);
    upsertMeta("name", "twitter:image", ogImage);

    let script;
    if (jsonLd) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = JSON.stringify({ "@context": "https://schema.org", ...jsonLd });
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullTitle, desc, url, type, ogImage, noindex, jsonLd ? JSON.stringify(jsonLd) : ""]);

  return null;
};

export default SEO;