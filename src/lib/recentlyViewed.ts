// src/lib/recentlyViewed.ts
// Client-side persistence for recently viewed products using localStorage + useSyncExternalStore.
import { useSyncExternalStore } from "react";
import type { LocalizedString, ProductData } from "@/lib/api";
import { primaryImage } from "@/lib/catalog";

export interface RecentlyViewedEntry {
  slug: string;
  id: string;
  name: LocalizedString | string;
  seriesSlug?: string;
  category: string;
  subcategory?: string;
  sku?: string;
  image?: string;
  basePrice: number;
  viewedAt: number;
}

const STORAGE_KEY = "manaku_recently_viewed";
const CHANGE_EVENT = "recentlyViewedUpdated";
const MAX_ITEMS = 8;

let cache: { raw: string | null; items: RecentlyViewedEntry[] } = { raw: null, items: [] };

function parse(raw: string | null): RecentlyViewedEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.slug === "string");
  } catch {
    return [];
  }
}

export function readRecentlyViewed(): RecentlyViewedEntry[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage may be disabled in private browsing.
  }
  if (raw !== cache.raw) {
    cache = { raw, items: parse(raw) };
  }
  return cache.items;
}

function writeRecentlyViewed(items: RecentlyViewedEntry[]) {
  const serialized = JSON.stringify(items);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Fallback to in-memory cache if storage is full or blocked.
  }
  cache = { raw: serialized, items };
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function recordProductView(product: ProductData) {
  if (!product?.slug) return;
  const entry: RecentlyViewedEntry = {
    slug: product.slug,
    id: product._id || product.slug,
    name: product.name,
    seriesSlug: product.collections?.[0],
    category: product.category,
    subcategory: product.subcategory,
    sku: product.variants?.[0]?.sku,
    image: primaryImage(product) || undefined,
    basePrice: Number(product.basePrice) || 0,
    viewedAt: Date.now(),
  };

  const current = readRecentlyViewed().filter((item) => item.slug !== entry.slug);
  writeRecentlyViewed([entry, ...current].slice(0, MAX_ITEMS));
}

export function clearRecentlyViewed() {
  writeRecentlyViewed([]);
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useRecentlyViewed(excludeSlug?: string) {
  const items = useSyncExternalStore(subscribe, readRecentlyViewed, () => []);
  return excludeSlug ? items.filter((item) => item.slug !== excludeSlug) : items;
}
