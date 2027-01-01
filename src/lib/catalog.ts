// src/lib/catalog.ts
// Storefront helpers shared by the catalog, series, product and cart pages.
import type { Language } from "@/contexts/LanguageContext";
import type { Discount, LocalizedString, ProductData, ProductVariantData } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/api";
import {
  categories,
  collections,
  subcategories,
  type CatalogCollection,
} from "@/data/catalogStructure";

/** Where the product list came from: the API, or the bundled catalog when the API is down. */
export type CatalogSource = "api" | "static";

/** Products from the bundled catalog have ids like "static:31" and cannot be ordered online. */
export const STATIC_ID_PREFIX = "static:";

export const isOrderableId = (id?: string) => Boolean(id) && !id!.startsWith(STATIC_ID_PREFIX);

export function getCollectionMeta(slug?: string): CatalogCollection | undefined {
  return collections.find((c) => c.slug === slug || c.id === slug);
}

export { categories, collections, subcategories };

export function localized(value: Partial<LocalizedString> | string | null | undefined, language: Language): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[language] || value.ru || value.en || value.uz || "";
}

export function productName(product: ProductData, language: Language): string {
  return localized(product.name, language) || product.slug;
}

/** "Шкаф офисный (ниша, 2 двери)" + "ALTO" → "Шкаф офисный ALTO (ниша, 2 двери)" */
export function nameWithSeries(name: string, seriesName: string): string {
  if (!seriesName || name.toLowerCase().includes(seriesName.toLowerCase())) return name;
  const details = name.search(/\s*\(/);
  return details > 0 ? `${name.slice(0, details)} ${seriesName}${name.slice(details)}` : `${name} ${seriesName}`;
}

/** A longer name is divided at its first "with", otherwise it would fill half of the screen. */
const LONG_NAME = 34;

/**
 * "Шкаф офисный (ниша, 2 двери)" → what it is and, apart from it, which one of its kind.
 * "Кровать двуспальная с мягкой обивкой и 2 выдвижными ящиками" → "Кровать двуспальная", "с мягкой…"
 */
export function splitName(name: string): { name: string; detail: string } {
  const inBrackets = name.match(/^(.+?)\s*\((.+)\)$/);
  const afterWith = name.length > LONG_NAME ? name.match(/^(.+?)\s+(с\s.+)$/) : null;
  const [, main, detail] = inBrackets ?? afterWith ?? [];
  return main ? { name: main, detail } : { name, detail: "" };
}

/** Sizes of a product without repeats: the same size in another material is not another size. */
export function productSizes(product: ProductData): string[] {
  return [...new Set(activeVariants(product).map((v) => v.size || ""))].filter(Boolean);
}

export function activeVariants(product: ProductData): ProductVariantData[] {
  return (product.variants || []).filter((v) => v.isActive !== false);
}

/** Cabinets that differ in nothing but the article have different fillings. The number of such a version,
 *  counted like on the page of the product; nothing when it is the only one. */
export function versionNumber(product?: ProductData, variant?: ProductVariantData): number | undefined {
  if (!product || !variant) return undefined;
  const looks = (v: ProductVariantData) => [v.size, v.material, v.color].map((x) => x || "").join("|");
  const same = activeVariants(product).filter((v) => looks(v) === looks(variant));
  return same.length > 1 ? same.indexOf(variant) + 1 || undefined : undefined;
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

/** Products marked "featured" in the admin panel go first, the rest keep the catalogue order. */
export const featuredFirst = (products: ProductData[]): ProductData[] =>
  [...products].sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));

export const isPriceOnRequest = (product: ProductData) => priceRange(product).min <= 0;

/** Photos the shop uploaded with the product, the main one first. */
export function uploadedPhotos(product: { images?: { url: string; isPrimary?: boolean }[] }): string[] {
  const images = product.images ?? [];
  const main = images.find((img) => img.isPrimary) ?? images[0];
  const urls = [main, ...images.filter((img) => img !== main)].map((img) => resolveMediaUrl(img?.url));
  return [...new Set(urls.filter(Boolean))];
}

/** Series (collection) the product belongs to, e.g. "alto". */
export const productSeries = (product: ProductData) => product.collections?.[0];

/** Primary article number / SKU for display on cards and detail pages. */
export function productArticleSku(product: ProductData, variant?: ProductVariantData | null): string {
  const candidate = variant?.sku || product.variants?.[0]?.sku || "";
  if (candidate && candidate !== `${product.slug}-default`) return candidate;
  return product.slug.toUpperCase();
}

/**
 * Pieces left of a variant (or of the whole product). Infinity for everything made to order:
 * only "in_stock" products are counted, exactly as checkout does it.
 */
export function stockLeft(product: ProductData, variant?: ProductVariantData | null): number {
  if (product.availability !== "in_stock") return Infinity;
  const variants = variant ? [variant] : activeVariants(product);
  return variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0);
}

/** "In stock" is said only while there is something in stock. */
export const isInStock = (product: ProductData, variant?: ProductVariantData | null) =>
  product.availability === "in_stock" && stockLeft(product, variant) > 0;

export function availabilityLabelKey(product: ProductData, variant?: ProductVariantData | null): string {
  if (product.availability === "in_stock") {
    return isInStock(product, variant) ? "product.inStock" : "product.outOfStock";
  }
  if (product.availability === "preorder") return "product.preorder";
  return "product.madeToOrder";
}

/** Price of the assembly service, or 0 when the product does not offer it. */
export const assemblyPriceOf = (product?: ProductData) =>
  product?.assemblyAvailable ? Math.max(0, Number(product.assemblyPrice) || 0) : 0;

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
