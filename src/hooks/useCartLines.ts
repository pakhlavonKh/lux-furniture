// src/hooks/useCartLines.ts
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { resolveMediaUrl, type CheckoutItemInput } from "@/lib/api";
import {
  applyDiscount,
  assemblyPriceOf,
  discountFor,
  isOrderableId,
  localized,
  primaryImage,
  stockLeft,
  variantLabel,
  variantPrice,
} from "@/lib/catalog";
import { MAX_QUANTITY, useCart, type CartItem } from "@/lib/cart";
import { needsPriceConfirmation, orderConfiguration, selectionLabel } from "@/lib/productConfig";

export interface CartLine {
  item: CartItem;
  name: string;
  image: string;
  /** Size, material, chosen colour, own dimensions, comment, assembly. */
  label: string;
  /** Price of one piece with the discount, without assembly. */
  unitPrice: number;
  basePrice: number;
  /** Assembly of one piece, 0 when it was not ordered. */
  assemblyPrice: number;
  lineTotal: number;
  vatPercent: number;
  discountPercent?: number;
  available: boolean;
  /** Set when there are fewer pieces than ordered: how many can still be taken in this line. */
  onlyLeft?: number;
  /** The most this line can hold. */
  maxQuantity: number;
  priceToConfirm: boolean;
}

/** Joins cart items with the current catalog: current price, discount and availability. */
export function useCartLines() {
  const { items } = useCart();
  const { data: catalog, isLoading } = useProducts();
  const { discounts } = useDiscounts();
  const { language, t } = useLanguage();

  const lines = useMemo<CartLine[]>(() => {
    const live = catalog?.source === "api";
    return items.map((item) => {
      const product = catalog?.products.find((p) => p._id === item.productId);
      const variant = product?.variants?.find((v) => v.sku === item.variantSku && v.isActive !== false);
      const basePrice = product && variant ? variantPrice(product, variant) : item.price;
      const discount = product ? discountFor(product._id, discounts) : undefined;
      const unitPrice = applyDiscount(basePrice, discount?.percentage);
      const assemblyPrice = item.assembly ? assemblyPriceOf(product) : 0;

      // The same variant in other colours takes from the same stock.
      const inOtherLines = items
        .filter((i) => i !== item && i.productId === item.productId && i.variantSku === item.variantSku)
        .reduce((sum, i) => sum + i.quantity, 0);
      const left = product && variant ? Math.max(0, stockLeft(product, variant) - inOtherLines) : Infinity;
      const enough = item.quantity <= left;

      return {
        item,
        name: product ? localized(product.name, language) : localized(item.nameI18n, language) || item.name,
        image: product ? primaryImage(product) : resolveMediaUrl(item.image),
        label: [
          variant
            ? variantLabel(variant)
            : variantLabel({ size: item.size, material: item.material, sku: item.variantSku, price: 0, stock: 0 }),
          // Carts saved before the choice became structured keep it as plain text.
          item.selection ? selectionLabel(item.selection, language) : item.color,
          item.assembly && t("product.assembly"),
        ]
          .filter(Boolean)
          .join(" · "),
        basePrice,
        unitPrice,
        assemblyPrice,
        lineTotal: (unitPrice + assemblyPrice) * item.quantity,
        vatPercent: product?.vatPercent ?? 12,
        discountPercent: discount?.percentage,
        available:
          isOrderableId(item.productId) &&
          (!live || (Boolean(product && variant) && basePrice > 0 && enough)),
        onlyLeft: enough ? undefined : left,
        maxQuantity: Math.max(1, Math.min(MAX_QUANTITY, left)),
        priceToConfirm: needsPriceConfirmation(item.selection),
      };
    });
  }, [items, catalog, discounts, language, t]);

  const orderable = lines.filter((l) => l.available);
  const total = orderable.reduce((sum, l) => sum + l.lineTotal, 0);
  const vat = Math.round(
    orderable.reduce((sum, l) => sum + l.lineTotal * (l.vatPercent / (100 + l.vatPercent)), 0)
  );
  return { lines, total, vat, isLoading, live: catalog?.source === "api" };
}

/** A cart line the way the checkout API takes it. */
export function toOrderItem({ item }: CartLine): CheckoutItemInput {
  return {
    productId: item.productId,
    variantSku: item.variantSku,
    quantity: item.quantity,
    ...(item.assembly ? { assemblySelected: true } : {}),
    configuration:
      orderConfiguration(item.selection) ?? (item.color ? { color: item.color } : undefined),
  };
}
