// src/data/staticCatalog.ts
// Read-only copy of the catalog built from catalogData.ts. Loaded lazily (dynamic
// import) only when the API cannot be reached, so shoppers still see the range
// while the backend is down. Products from here cannot be added to the cart.
import en from "@/locales/en.json";
import ru from "@/locales/ru.json";
import uz from "@/locales/uz.json";
import type { ProductData } from "@/lib/api";
import { STATIC_ID_PREFIX } from "@/lib/catalog";
import { getProducts } from "./catalogData";

type Dict = Record<string, unknown>;

function lookup(dict: Dict, key?: string): string {
  if (!key) return "";
  const value = key
    .split(".")
    .reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Dict)[part] : undefined), dict);
  return typeof value === "string" ? value : "";
}

function localized(key?: string, fallback = "") {
  const ruText = lookup(ru as Dict, key) || fallback;
  return {
    ru: ruText,
    en: lookup(en as Dict, key) || ruText,
    uz: lookup(uz as Dict, key) || ruText,
  };
}

export function loadStaticProducts(): ProductData[] {
  return getProducts().map((p) => {
    const basePrice = Number(p.basePrice) > 0 ? Number(p.basePrice) : 0;
    const variants =
      p.variants && p.variants.length > 0
        ? p.variants
        : [{ id: "default", sku: p.sku, size: p.size, color: p.color, material: p.material }];

    return {
      _id: `${STATIC_ID_PREFIX}${p.id}`,
      slug: p.slug.toLowerCase(),
      name: localized(p.nameKey, `#${p.id}`),
      description: localized(p.descriptionKey),
      shortDescription: localized(p.shortDescriptionKey),
      category: p.categoryId,
      subcategory: p.subcategoryId,
      collections: p.collectionIds || [],
      ikpu: "",
      packageNumber: "",
      basePrice,
      vatPercent: p.vatPercent ?? 12,
      availability: "made_to_order",
      // Product photos live on the backend (/uploads); none are available offline.
      images: [],
      variants: variants.map((v) => ({
        sku: v.sku || `${p.slug}-${v.id}`,
        color: v.color,
        size: v.size,
        material: v.material,
        price: Number(v.price) > 0 ? Number(v.price) : basePrice,
        stock: 0,
        isActive: true,
      })),
      isActive: true,
    };
  });
}
