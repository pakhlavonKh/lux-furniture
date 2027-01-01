// src/lib/seo.ts — title, description and canonical address of every page, in one place: the pages
// set them while the app runs, and scripts/prerender.mjs writes the same into the HTML files for
// search engines and link previews, which do not run the app.
import type { Language } from "@/contexts/LanguageContext";
import { ASSORTMENT_GROUPS, getSeriesProfile } from "@/data/catalogueConfig";
import { typeById } from "@/data/furnitureTypes";
import { resolveMediaUrl, type ProductData } from "@/lib/api";
import { activeVariants, localized, productName } from "@/lib/catalog";
import { productShortDescription, productSummary } from "@/lib/productSummary";
import type { Series } from "@/lib/series";
import { SITE_URL } from "@/lib/site";

export interface PageSeo {
  title: string;
  description: string;
  /** Canonical address, always on the site's own domain. */
  url: string;
  /** Picture of the link preview; the common one when omitted. */
  image?: string;
  /** Personal pages and errors: nothing for search engines. */
  noindex?: boolean;
}

type Translate = (key: string, vars?: Record<string, string | number>) => string;

interface FixedPage {
  title: (t: Translate) => string;
  description: (t: Translate) => string;
  noindex?: boolean;
}

const branded = (text: string) => `${text} | Manaku`;

const personal = (titleKey: string): FixedPage => ({
  title: (t) => branded(t(titleKey)),
  description: (t) => t("catalog.seo.description"),
  noindex: true,
});

/** Every page with a fixed address. */
export const FIXED_PAGES = {
  "/": { title: (t) => t("home.seo.title"), description: (t) => t("home.seo.description") },
  "/catalog": { title: (t) => t("catalog.seo.title"), description: (t) => t("catalog.seo.description") },
  "/series": { title: (t) => t("collections.seo.title"), description: (t) => t("collections.seo.description") },
  "/rooms": { title: (t) => t("rooms.seoTitle"), description: (t) => t("rooms.lead") },
  "/corporate": { title: (t) => t("corporatePage.seoTitle"), description: (t) => t("corporatePage.seoDesc") },
  "/delivery": { title: (t) => t("deliveryPage.seoTitle"), description: (t) => t("deliveryPage.seoDesc") },
  "/about": { title: (t) => t("about.seo.title"), description: (t) => t("about.seo.description") },
  "/contact": { title: (t) => t("contact.seo.title"), description: (t) => t("contact.seo.description") },
  "/privacy": { title: (t) => `${t("legal.privacy.title")} — Manaku`, description: (t) => t("legal.privacy.lead") },
  "/terms": { title: (t) => `${t("legal.terms.title")} — Manaku`, description: (t) => t("legal.terms.lead") },
  "/login": { title: (t) => t("auth.seoLoginTitle"), description: (t) => t("auth.seoDescription"), noindex: true },
  "/signup": { title: (t) => t("auth.seoSignupTitle"), description: (t) => t("auth.seoDescription"), noindex: true },
  "/cart": { title: (t) => t("cart.seo.title"), description: (t) => t("cart.seo.description"), noindex: true },
  "/checkout": personal("checkout.title"),
  "/account": personal("account.myAccount"),
  "/admin": personal("admin.title"),
} satisfies Record<string, FixedPage>;

export type FixedPath = keyof typeof FIXED_PAGES;

/** Second addresses of the same pages. The first one is canonical. */
export const ALIASES: Record<string, FixedPath> = {
  "/showcase": "/",
  "/projects": "/rooms",
  "/profile": "/account",
  "/collections": "/series",
  "/b2b": "/corporate",
  "/payment": "/delivery",
  "/warranty": "/delivery",
  "/production": "/about",
};

export function pageSeo(path: FixedPath, t: Translate): PageSeo {
  const page: FixedPage = FIXED_PAGES[path];
  return {
    title: page.title(t),
    description: page.description(t),
    url: `${SITE_URL}${path}`,
    noindex: page.noindex,
  };
}

/** /category/<id>: a furniture type, an assortment group or one of the broad categories. */
export function categorySeo(id: string, t: Translate, language: Language): PageSeo {
  const type = typeById(id);
  const name = type
    ? t(`furnitureTypes.${type.id}`)
    : localized(ASSORTMENT_GROUPS.find((group) => group.id === id)?.name, language);
  return {
    title: name ? branded(name) : t("catalog.seo.title"),
    description: name ? t("catalog.seo.categoryDescription", { name }) : t("catalog.seo.description"),
    url: `${SITE_URL}/category/${type?.id ?? id}`,
  };
}

export function seriesSeo(series: Series, t: Translate, language: Language): PageSeo {
  const profile = getSeriesProfile(series.slug);
  const kind = profile ? localized(profile.categoryLabel, language) : t("common.series");
  return {
    title: branded(`${series.name} — ${kind}`),
    description: series.description || localized(profile?.intro, language) || series.name,
    url: `${SITE_URL}/series/${series.slug}`,
  };
}

export function productSeo(
  product: ProductData,
  seriesName: string,
  t: Translate,
  language: Language
): PageSeo {
  const name = productName(product, language);
  const photo = resolveMediaUrl((product.images?.find((img) => img.isPrimary) ?? product.images?.[0])?.url);
  return {
    title: localized(product.seo?.title, language) || branded(seriesName ? `${name} — ${seriesName}` : name),
    description:
      localized(product.seo?.description, language) ||
      productShortDescription(product, seriesName, language) ||
      productSummary(product, activeVariants(product)[0], seriesName, t, language),
    url: `${SITE_URL}/product/${product.slug}`,
    image: photo ? new URL(photo, SITE_URL).href : undefined,
  };
}
