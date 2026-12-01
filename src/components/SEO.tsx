import { useEffect } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { SITE_URL } from "@/lib/site";

interface SEOProps {
  title: string;
  description: string;
  /** Page URL; only its path is used, the origin always comes from SITE_URL. */
  url: string;
  image?: string;
}

function setMeta(selector: string, value: string) {
  document.querySelector(selector)?.setAttribute("content", value);
}

export function SEO({ title, description, url, image = `${SITE_URL}/og.jpg` }: SEOProps) {
  const { language } = useLanguage();

  useEffect(() => {
    const path = new URL(url, SITE_URL).pathname;
    const canonical = `${SITE_URL}${path}`;

    document.title = title;
    document.documentElement.lang = language;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', canonical);
    setMeta('meta[property="og:image"]', image);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);

    // Each page is its own canonical URL (index.html ships the home page URL).
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
    // No hreflang alternates: the language is a client setting, there are no /ru or /uz URLs.
  }, [title, description, url, image, language]);

  return null;
}
