// src/lib/gridScale.ts — one scale for a whole list of models (components/catalog/ModelGrid.tsx).
import type { ProductData } from "@/lib/api";
import { activeVariants } from "@/lib/catalog";
import { dimensionsOf, pulledBounds, shotOf } from "@/lib/shots";

const LARGEST_SCALE = 0.19;
const SMALLEST_SCALE = 0.05;
/** Narrowest column of the grid, px. A phone shows two narrower ones, the smallest phone one. */
const COLUMN = 236;
const TWO_COLUMNS = 300;
/** Free space next to the piece in its column, px. */
export const AIR = 28;

export interface Measured {
  product: ProductData;
  width: number;
  /** Height of the picture, mm: the depth is seen from above and adds to it. */
  height: number;
}

export function measure(product: ProductData): Measured {
  const [variant] = activeVariants(product);
  const size = variant?.size;
  const box = dimensionsOf(product, size);
  const shot = shotOf(product.slug, size, variant?.sku);
  if (shot) {
    const { width, height } = pulledBounds(shot, box?.width, box?.height);
    return { product, width, height };
  }
  return { product, width: box?.width ?? 0, height: box ? box.height + box.depth * 0.2 : 0 };
}

const quantile = (values: number[], q: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
};

/** Scale and columns of a list in a container of the given width. */
export function gridScale(products: ProductData[], width: number) {
  const columns = width < TWO_COLUMNS ? 1 : width < 640 ? 2 : Math.max(1, Math.floor(width / COLUMN));
  const column = width / columns;
  const sizes = products.map(measure).filter((m) => m.width > 0);
  const usual = quantile(sizes.map((m) => m.width), 0.7) || 1000;
  const widest = Math.max(1, ...sizes.map((m) => m.width));
  const scale = Math.max(
    SMALLEST_SCALE,
    Math.min(LARGEST_SCALE, (column - AIR) / usual, (width - AIR) / widest)
  );
  return { columns, column, scale };
}
