// src/lib/requestItem.ts — a model on its way into the calculation.
import type { Language } from "@/contexts/LanguageContext";
import type { ProductData, ProductVariantData } from "@/lib/api";
import type { CartItem } from "@/lib/cart";
import { productName, variantPrice } from "@/lib/catalog";
import type { ProductSelection } from "@/lib/productConfig";

export function requestItem(
  product: ProductData,
  variant: ProductVariantData,
  language: Language,
  chosen: { selection?: ProductSelection; assembly?: boolean } = {}
): Omit<CartItem, "id" | "quantity"> {
  return {
    productId: product._id || product.slug,
    slug: product.slug,
    name: productName(product, language),
    nameI18n: product.name,
    price: variantPrice(product, variant),
    image: product.images?.[0]?.url || "",
    variantSku: variant.sku,
    size: variant.size,
    material: variant.material,
    ...chosen,
  };
}
