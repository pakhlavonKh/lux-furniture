// src/lib/gridItems.ts — what stands in a grid of pictures (components/catalog/ModelGrid.tsx): a single
// model, or a family of models behind one picture.
import type { Language } from "@/contexts/LanguageContext";
import type { ProductData } from "@/lib/api";
import { nameWithSeries, productName, splitName } from "@/lib/catalog";

export interface GridItem {
  key: string;
  /** The model in the picture and behind the link. */
  product: ProductData;
  name: string;
  /** A few words under the name: how many models there are, or which one it is. */
  note?: string;
  /** Where the picture leads, when it is not the page of the model. */
  href?: string;
  /** All the products the price is looked for in; the product itself by default. */
  products?: ProductData[];
}

/** "Шкаф офисный (ниша, 2 двери)" of ALTO → "Шкаф офисный ALTO" and "ниша, 2 двери" under it. */
export function modelItem(product: ProductData, language: Language, seriesName = ""): GridItem {
  const { name, detail } = splitName(productName(product, language));
  return { key: product.slug, product, name: nameWithSeries(name, seriesName), note: detail };
}
