// src/lib/productSummary.ts — facts about a product in words: for its page, search engines and
// link previews.
import type { Language } from "@/contexts/LanguageContext";
import {
  getAssortmentConfig,
  getAssortmentGroupForProduct,
  getSeriesProfile,
} from "@/data/catalogueConfig";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import type { ProductData, ProductVariantData } from "@/lib/api";
import { localized, productName, productSeries } from "@/lib/catalog";

type Translate = (key: string) => string;

export function productMaterial(
  product: ProductData,
  variant: ProductVariantData | undefined,
  language: Language
): string {
  return variant?.material || localized(getSeriesProfile(productSeries(product))?.materials, language);
}

/** Variant sizes are in millimetres, the dimensions typed in the admin panel in centimetres. */
export function productSize(
  product: ProductData,
  variant: ProductVariantData | undefined,
  t: Translate
): string {
  if (variant?.size) return `${variant.size.replace(/\*/g, " × ")} ${t("common.mm")}`;
  const { width, depth, height } = product.dimensions ?? {};
  if (!width) return "";
  const fromCm = (value?: number) => (value ? Math.round(value * 10) : "—");
  return `${fromCm(width)} × ${fromCm(depth)} × ${fromCm(height)} ${t("common.mm")}`;
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * The short description from the admin panel. The catalogue was loaded with "name + series" in this
 * field ("Шкаф офисный ALTO"): that repeats the title and describes nothing, so it counts as empty.
 */
export function productShortDescription(product: ProductData, seriesName: string, language: Language): string {
  const text = localized(product.shortDescription, language);
  const title = [...Object.values(product.name ?? {}), seriesName, ...(product.collections ?? [])].join(" ");
  const known = new Set(words(title));
  return words(text).every((word) => known.has(word)) ? "" : text;
}

/** The description from the admin panel or, while nobody has written it, the known facts. */
export function productSummary(
  product: ProductData,
  variant: ProductVariantData | undefined,
  seriesName: string,
  t: Translate,
  language: Language
): string {
  const written =
    localized(product.description, language) || productShortDescription(product, seriesName, language);
  if (written) return written;

  const type = typeOfSubcategory(product.subcategory);
  const profile = getSeriesProfile(productSeries(product));
  const material = productMaterial(product, variant, language);
  const size = productSize(product, variant, t);
  const facts = [
    `${productName(product, language)}${seriesName ? ` (${t("common.series")} ${seriesName})` : ""}`,
    type
      ? t(`furnitureTypes.${type.id}`)
      : localized(getAssortmentConfig(getAssortmentGroupForProduct(product)).name, language),
    material && `${t("product.materialLabel")}: ${material}`,
    size && `${t("product.dimensionsLabel")}: ${size}`,
    profile &&
      `${t("seriesPage.configurations")}: ${profile.configurations.map((c) => localized(c, language)).join(", ")}`,
  ];
  return `${facts.filter(Boolean).join(". ")}.`;
}
