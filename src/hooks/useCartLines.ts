// src/hooks/useCartLines.ts
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { resolveMediaUrl } from "@/lib/api";
import {
  applyDiscount,
  discountFor,
  isOrderableId,
  localized,
  primaryImage,
  variantLabel,
  variantPrice,
} from "@/lib/catalog";
import { useCart, type CartItem } from "@/lib/cart";

export interface CartLine {
  item: CartItem;
  name: string;
  image: string;
  label: string;
  unitPrice: number;
  basePrice: number;
  discountPercent?: number;
  available: boolean;
}

/** Joins cart items with the current catalog: current price, discount and availability. */
export function useCartLines() {
  const { items } = useCart();
  const { data: catalog, isLoading } = useProducts();
  const { discounts } = useDiscounts();
  const { language } = useLanguage();

  const lines = useMemo<CartLine[]>(() => {
    const live = catalog?.source === "api";
    return items.map((item) => {
      const product = catalog?.products.find((p) => p._id === item.productId);
      const variant = product?.variants?.find((v) => v.sku === item.variantSku && v.isActive !== false);
      const basePrice = product && variant ? variantPrice(product, variant) : item.price;
      const discount = product ? discountFor(product._id, discounts) : undefined;
      const available =
        isOrderableId(item.productId) && (!live || (Boolean(product && variant) && basePrice > 0));

      return {
        item,
        name: product ? localized(product.name, language) : localized(item.nameI18n, language) || item.name,
        image: product ? primaryImage(product) : resolveMediaUrl(item.image),
        label: variant ? variantLabel(variant) : variantLabel({ ...item, sku: item.variantSku, price: 0, stock: 0 }),
        basePrice,
        discountPercent: discount?.percentage,
        unitPrice: applyDiscount(basePrice, discount?.percentage),
        available,
      };
    });
  }, [items, catalog, discounts, language]);

  const total = lines.filter((l) => l.available).reduce((sum, l) => sum + l.unitPrice * l.item.quantity, 0);
  return { lines, total, isLoading, live: catalog?.source === "api" };
}
