// src/lib/families.ts — models of one series and one type are one choice: "ALTO desks". The catalogue
// shows a picture for each family, the page of a product switches between its models.
import { typeOfSubcategory, type FurnitureTypeId } from "@/data/furnitureTypes";
import type { ProductData } from "@/lib/api";
import { productSeries } from "@/lib/catalog";

export interface Family {
  key: string;
  /** Empty for a model without a series: it is a family of its own. */
  series?: string;
  type?: FurnitureTypeId;
  products: ProductData[];
}

const keyOf = (product: ProductData) => {
  const series = productSeries(product);
  return series ? `${series}|${typeOfSubcategory(product.subcategory)?.id ?? ""}` : product.slug;
};

/** In the order of the list. */
export function familiesOf(products: ProductData[]): Family[] {
  const families = new Map<string, Family>();
  for (const product of products) {
    const key = keyOf(product);
    const family = families.get(key);
    if (family) family.products.push(product);
    else
      families.set(key, {
        key,
        series: productSeries(product),
        type: typeOfSubcategory(product.subcategory)?.id,
        products: [product],
      });
  }
  return [...families.values()];
}

/** The product and the other models of its family. */
export const familyOf = (products: ProductData[], product: ProductData): ProductData[] => {
  const key = keyOf(product);
  const family = products.filter((p) => keyOf(p) === key);
  return family.some((p) => p.slug === product.slug) ? family : [product];
};
