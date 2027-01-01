// src/lib/seoModels.ts — title and description of a series and of a product. Apart from seo.ts: the
// texts of the series are loaded only with the pages that show them.
import type { Language } from "@/contexts/LanguageContext";
import { getSeriesProfile } from "@/data/seriesProfiles";
import { resolveMediaUrl, type ProductData } from "@/lib/api";
import { activeVariants, localized, productName } from "@/lib/catalog";
import { productShortDescription, productSummary } from "@/lib/productSummary";
import { branded, type PageSeo, type Translate } from "@/lib/seo";
import type { Series } from "@/lib/series";
import { SITE_URL } from "@/lib/site";

export function seriesSeo(series: Series, t: Translate, language: Language): PageSeo {
  const profile = getSeriesProfile(series.slug);
  const kind = profile ? localized(profile.categoryLabel, language) : t("common.series");
  return {
    title: branded(`${series.name} — ${kind}`),
    description: series.description || localized(profile?.lead, language) || series.name,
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
