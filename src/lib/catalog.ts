// src/lib/catalog.ts
// Storefront helpers shared by the catalog, collection, product and cart pages.
import type { Language } from "@/contexts/LanguageContext";
import type { Discount, LocalizedString, ProductData, ProductVariantData } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/api";
import {
  categories,
  collections,
  subcategories,
  type CatalogCollection,
} from "@/data/catalogStructure";

import altoCover from "@/assets/collections/alto.webp";
import artVisionCover from "@/assets/collections/art-vision.webp";
import driveCover from "@/assets/collections/drive.webp";
import genesisCover from "@/assets/collections/genesis.webp";
import metarCover from "@/assets/collections/metar.webp";
import negoziatoreCover from "@/assets/collections/negoziatore.webp";

/** Where the product list came from: the API, or the bundled catalog when the API is down. */
export type CatalogSource = "api" | "static";

/** Products from the bundled catalog have ids like "static:31" and cannot be ordered online. */
export const STATIC_ID_PREFIX = "static:";

export const isOrderableId = (id?: string) => Boolean(id) && !id!.startsWith(STATIC_ID_PREFIX);

/** Cover photos of series that have one (files are named after the series). */
const COLLECTION_COVERS: Record<string, string> = {
  alto: altoCover,
  "art-vision": artVisionCover,
  drive: driveCover,
  genesis: genesisCover,
  metar: metarCover,
  negoziatore: negoziatoreCover,
};

export function collectionCover(slug?: string): string | undefined {
  return slug ? COLLECTION_COVERS[slug] : undefined;
}

export function getCollectionMeta(slug?: string): CatalogCollection | undefined {
  return collections.find((c) => c.slug === slug || c.id === slug);
}

export { categories, collections, subcategories };

export function localized(value: Partial<LocalizedString> | string | undefined, language: Language): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[language] || value.ru || value.en || value.uz || "";
}

export function productName(product: ProductData, language: Language): string {
  return localized(product.name, language) || product.slug;
}

export function activeVariants(product: ProductData): ProductVariantData[] {
  return (product.variants || []).filter((v) => v.isActive !== false);
}

/** Effective price of a variant: its own price, otherwise the product base price. */
export function variantPrice(product: ProductData, variant?: ProductVariantData | null): number {
  const own = Number(variant?.price) || 0;
  return own > 0 ? own : Number(product.basePrice) || 0;
}

/** Lowest/highest orderable price. { min: 0 } means "price on request". */
export function priceRange(product: ProductData): { min: number; max: number } {
  const prices = activeVariants(product)
    .map((v) => variantPrice(product, v))
    .filter((p) => p > 0);
  if (prices.length === 0) {
    const base = Number(product.basePrice) || 0;
    return { min: base, max: base };
  }
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export const isPriceOnRequest = (product: ProductData) => priceRange(product).min <= 0;

export function primaryImage(product: ProductData): string {
  const image = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  return resolveMediaUrl(image?.url);
}

/** Series (collection) the product belongs to, e.g. "alto". */
export const productSeries = (product: ProductData) => product.collections?.[0];

/** Best active discount for a product, matching how checkout prices the order. */
export function discountFor(productId: string | undefined, discounts: Discount[]): Discount | undefined {
  if (!productId) return undefined;
  let best: Discount | undefined;
  for (const discount of discounts) {
    if (!discount.isActive || !(discount.percentage > 0)) continue;
    const ids = Array.isArray(discount.productIds) ? discount.productIds.map(String) : [];
    if (!ids.includes(String(productId))) continue;
    if (!best || discount.percentage > best.percentage) best = discount;
  }
  return best;
}

export const applyDiscount = (price: number, percentage = 0) =>
  percentage > 0 ? Math.round(price * (1 - percentage / 100)) : price;

/** Human-readable variant label for customers (size / material / color, never the SKU). */
export function variantLabel(variant: ProductVariantData): string {
  const size = variant.size ? variant.size.replace(/\*/g, " × ") : "";
  return [size, variant.material, variant.color].filter(Boolean).join(" · ");
}

/** Category ids that actually have products, in catalog order. */
export function categoriesWithProducts(products: ProductData[]) {
  const used = new Set(products.map((p) => p.category));
  return [...categories]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter((c) => used.has(c.id));
}

/** Subcategories of a category that actually have products, in catalog order. */
export function subcategoriesWithProducts(products: ProductData[], categoryId: string) {
  const used = new Set(products.filter((p) => p.category === categoryId).map((p) => p.subcategory));
  return subcategories
    .filter((s) => s.categoryId === categoryId && used.has(s.id))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
