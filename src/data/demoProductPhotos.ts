// src/data/demoProductPhotos.ts
// TEMPORARY photos for products that have no photo in the database yet, so the catalogue can be
// judged with real pictures instead of empty placeholders. Uploaded photos always win.
//
// Photos live in src/assets/demo/<subcategory>/ as 900×900 squares on white (like the
// MANN HOME cards). A file name starts with the series slug ("alto-2.webp"): products of that
// series get their own series' photos first. "stock-*.webp" are free photos from Unsplash
// (Unsplash License) for product types we have no own photos of (beds, chests, reception…).
//
// To go back to the branded placeholder, set SHOW_DEMO_PHOTOS to false.
export const SHOW_DEMO_PHOTOS = true;

interface DemoPhoto {
  series: string;
  url: string;
}

const files = import.meta.glob("../assets/demo/*/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const POOLS: Record<string, DemoPhoto[]> = {};
for (const path of Object.keys(files).sort()) {
  const match = path.match(/demo\/([^/]+)\/([^/]+)\.webp$/);
  if (!match) continue;
  const [, subcategory, name] = match;
  const series = name.startsWith("stock-") ? "stock" : name.replace(/-\d+$/, "");
  (POOLS[subcategory] ||= []).push({ series, url: files[path] });
}

/** Product types without photos of their own borrow the closest pool. */
const POOL_ALIASES: Record<string, string> = {
  "home-desks": "office-desks",
  "kitchen-document-cabinets": "office-document-cabinets",
};

const CATEGORY_DEFAULTS: Record<string, string> = {
  home: "home-beds",
  kitchen: "office-document-cabinets",
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rotate<T>(list: T[], start: number): T[] {
  if (list.length === 0) return list;
  const offset = start % list.length;
  return [...list.slice(offset), ...list.slice(0, offset)];
}

interface DemoPhotoTarget {
  slug?: string;
  category?: string;
  subcategory?: string;
  collections?: string[];
}

/**
 * Demo photos for a product (first = card photo). The choice depends only on the slug,
 * so a product always shows the same photo and neighbours in the grid rarely repeat.
 */
export function demoProductPhotos(product: DemoPhotoTarget, count = 4): string[] {
  if (!SHOW_DEMO_PHOTOS) return [];
  const sub = product.subcategory || "";
  const pool =
    POOLS[sub] ||
    POOLS[POOL_ALIASES[sub] || ""] ||
    POOLS[CATEGORY_DEFAULTS[product.category || ""] || ""] ||
    POOLS["office-sets"] ||
    [];
  if (pool.length === 0) return [];

  const series = product.collections?.[0];
  const seed = hash(product.slug || sub);
  const own = series ? pool.filter((p) => p.series === series) : [];
  const others = pool.filter((p) => !own.includes(p));
  const ordered = [...rotate(own, seed), ...rotate(others, seed >>> 3)];
  return ordered.slice(0, count).map((p) => p.url);
}

/** One representative photo per subcategory (e.g. for category tiles). */
export function demoPhotoFor(subcategory: string, series?: string): string | undefined {
  const pool = POOLS[subcategory] || POOLS[POOL_ALIASES[subcategory] || ""] || [];
  return (series && pool.find((p) => p.series === series)?.url) || pool[0]?.url;
}
