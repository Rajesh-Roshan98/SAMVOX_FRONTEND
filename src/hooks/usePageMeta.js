import { useEffect } from "react";
import { APP_CONFIG } from "@/constants/appConstants";

/**
 * Sets document title, meta description, canonical link, and Open Graph tags per route.
 * @param {Object} options
 * @param {string} options.title - Page-specific title (will be suffixed with " | SAMVOX" unless already present)
 * @param {string} options.description - Unique meta description for the page
 * @param {string} [options.path] - Canonical path (defaults to window.location.pathname)
 */
export function usePageMeta({ title, description, path }) {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const brandName = APP_CONFIG?.NAME || "SAMVOX";
    const fullTitle = title
      ? title.includes(brandName)
        ? title
        : `${title} | ${brandName}`
      : `${brandName} — ${APP_CONFIG?.TAGLINE || "Where Conversations Connect"}`;

    document.title = fullTitle;

    const setMeta = (selector, attrName, attrValue, content) => {
      if (!content) return;
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attrName, attrValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    if (description) {
      setMeta('meta[name="description"]', "name", "description", description);
      setMeta('meta[property="og:description"]', "property", "og:description", description);
    }

    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const canonicalPath = path || (typeof window !== "undefined" ? window.location.pathname : "/");
    const canonicalUrl = `${origin}${canonicalPath}`;

    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);
  }, [title, description, path]);
}

export default usePageMeta;
