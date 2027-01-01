// src/lib/lineup.ts — which models stand in a row and in what order (components/catalog/Lineup.tsx).
import { typeOfSubcategory, type FurnitureTypeId } from "@/data/furnitureTypes";
import type { ProductData } from "@/lib/api";
import { activeVariants } from "@/lib/catalog";
import { dimensionsOf, shotOf, type Dimensions, type Shot } from "@/lib/shots";

/** From tall to low, storage first: the row reads as a skyline. */
const ORDER: FurnitureTypeId[] = [
  "document-cabinets",
  "wardrobes",
  "kitchen",
  "beds",
  "reception",
  "desks",
  "mobile-pedestals",
  "side-cabinets",
  "conference-tables",
  "chests",
  "credenzas",
  "coffee-tables",
  "partitions",
  "accessories",
];

export interface LineupPiece {
  product: ProductData;
  shot: Shot;
  size: Dimensions;
}

/** The first size of a model and its picture. */
export function pieceOf(product: ProductData): LineupPiece[] {
  const [variant] = activeVariants(product);
  const shot = shotOf(product.slug, variant?.size, variant?.sku);
  const size = dimensionsOf(product, variant?.size);
  return shot && size ? [{ product, shot, size }] : [];
}

/** Models that have a picture, in the order of the row. Sets repeat the other models. */
export function lineupOf(products: ProductData[], limit = 24): LineupPiece[] {
  const rank = (p: ProductData) => {
    const index = ORDER.indexOf(typeOfSubcategory(p.subcategory)?.id as FurnitureTypeId);
    return index < 0 ? ORDER.length : index;
  };
  return products
    .filter((p) => p.subcategory !== "office-sets")
    .flatMap(pieceOf)
    .sort((a, b) => rank(a.product) - rank(b.product) || b.size.height - a.size.height)
    .slice(0, limit);
}
