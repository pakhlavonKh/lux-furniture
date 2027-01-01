// src/prerender.ts — pages written into HTML files at build time (scripts/prerender.mjs), so that
// search engines and link previews in Telegram see the title, the description and the picture of
// each page without running the app.
import { getNestedTranslation, getTranslations } from "@/contexts/LanguageContext";
import { ASSORTMENT_GROUPS } from "@/data/catalogueConfig";
import { furnitureTypes } from "@/data/furnitureTypes";
import { loadStaticProducts } from "@/data/staticCatalog";
import type { Collection, ProductData } from "@/lib/api";
import { categories, productSeries } from "@/lib/catalog";
import { interpolate } from "@/lib/format";
import { DEFAULT_LANGUAGE } from "@/lib/languageUrl";
import { ALIASES, categorySeo, FIXED_PAGES, pageSeo, type FixedPath, type PageSeo } from "@/lib/seo";
import { productSeo, seriesSeo } from "@/lib/seoModels";
import { mergeSeries } from "@/lib/series";
import { SITE_URL } from "@/lib/site";

export interface Page extends PageSeo {
  path: string;
  /** Listed in the sitemap: the page itself, not its second address. */
  listed: boolean;
  updatedAt?: string;
}

/** What the shop sells. Without it (no API at build time) the catalogue bundled with the site. */
export interface CatalogueData {
  products: ProductData[];
  collections?: Collection[];
}

const t = (key: string, vars?: Record<string, string | number>) => {
  const text = getNestedTranslation(getTranslations(DEFAULT_LANGUAGE), key, key);
  return vars ? interpolate(text, vars) : text;
};

/** An address that can also be a file name. Anything else is left to the app itself. */
const isPlainSlug = (slug: string) => /^[a-z0-9][a-z0-9_-]*$/i.test(slug);

export function listPages({ products, collections }: CatalogueData = { products: loadStaticProducts() }): Page[] {
  const language = DEFAULT_LANGUAGE;
  const series = mergeSeries(collections, language).filter((s) => isPlainSlug(s.slug));
  const seriesNames = new Map(series.map((s) => [s.id, s.name]));
  const listedCategories = [...furnitureTypes, ...ASSORTMENT_GROUPS].map((c) => c.id as string);
  const broadCategories = [...categories.map((c) => c.id), "storage", "components"].filter(
    (id) => !listedCategories.includes(id)
  );

  return [
    ...(Object.keys(FIXED_PAGES) as FixedPath[]).map((path) => {
      const seo = pageSeo(path, t);
      return { ...seo, path, listed: !seo.noindex };
    }),
    ...Object.entries(ALIASES).map(([path, main]) => ({ ...pageSeo(main, t), path, listed: false })),
    ...listedCategories.map((id) => ({
      ...categorySeo(id, t, language),
      path: `/category/${id}`,
      listed: true,
    })),
    ...broadCategories.map((id) => ({
      ...categorySeo(id, t, language),
      path: `/category/${id}`,
      listed: false,
    })),
    ...series.map((s) => ({ ...seriesSeo(s, t, language), path: `/series/${s.slug}`, listed: true })),
    ...products
      .filter((product) => product.isActive !== false && isPlainSlug(product.slug))
      .map((product) => ({
        ...productSeo(product, seriesNames.get(productSeries(product) ?? "") ?? "", t, language),
        path: `/product/${product.slug}`,
        listed: true,
        updatedAt: product.updatedAt,
      })),
  ];
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The built index.html with the head of the given page. */
export function renderPage(template: string, page: Page): string {
  let html = template;
  const replace = (pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`index.html has no ${pattern}`);
    html = html.replace(pattern, () => value);
  };
  const meta = (attribute: string, value: string) =>
    replace(
      new RegExp(`<meta ${attribute} content="[^"]*"\\s*/?>`),
      `<meta ${attribute} content="${escapeHtml(value)}" />`
    );

  replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
  meta('name="description"', page.description);
  meta('property="og:title"', page.title);
  meta('property="og:description"', page.description);
  meta('property="og:image"', page.image ?? `${SITE_URL}/og.jpg`);
  if (page.image) {
    // These sizes describe the common picture.
    replace(/\s*<meta property="og:image:width"[^>]*>/, "");
    replace(/\s*<meta property="og:image:height"[^>]*>/, "");
  }
  if (page.noindex) {
    meta('name="robots"', "noindex");
    meta('name="googlebot"', "noindex");
  }
  // index.html also answers for addresses that have no file (a product added after the build), so
  // it must not name the home page as their canonical address.
  if (page.path !== "/") {
    const url = escapeHtml(page.url);
    replace(
      /<\/title>/,
      `</title>\n    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />`
    );
  }
  return html;
}

export function renderSitemap(pages: Page[]): string {
  const urls = pages
    .filter((page) => page.listed)
    .map(({ url, updatedAt }) => {
      const modified = updatedAt ? `<lastmod>${updatedAt.slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${escapeHtml(url)}</loc>${modified}</url>`;
    });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>\n",
  ].join("\n");
}

export const sitemapUrl = `${SITE_URL}/sitemap.xml`;
