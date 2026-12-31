// src/hooks/useSeo.ts
import { useEffect } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { PageSeo } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/** What index.html says about indexable pages; restored after a page with noindex. */
const ROBOTS = {
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  googlebot: "index, follow",
};

function setMeta(selector: string, value: string) {
  document.querySelector(selector)?.setAttribute("content", value);
}

/** Title, description, canonical address and indexing rule of the current page. */
export function useSeo({ title, description, url, image = `${SITE_URL}/og.jpg`, noindex = false }: PageSeo) {
  const { language } = useLanguage();

  useEffect(() => {
    const canonical = `${SITE_URL}${new URL(url, SITE_URL).pathname}`;

    document.title = title;
    document.documentElement.lang = language;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', canonical);
    setMeta('meta[property="og:image"]', image);
    setMeta('meta[name="robots"]', noindex ? "noindex" : ROBOTS.robots);
    setMeta('meta[name="googlebot"]', noindex ? "noindex" : ROBOTS.googlebot);

    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
    // No hreflang alternates: the language is a client setting, there are no /ru or /uz URLs.
  }, [title, description, url, image, noindex, language]);
}
