// src/hooks/useCartLines.ts — the calculation joined with the current catalogue.
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import type { CheckoutItemInput, LeadItem, ProductData } from "@/lib/api";
import {
  applyDiscount,
  assemblyPriceOf,
  discountFor,
  isOrderableId,
  localized,
  nameWithSeries,
  productSeries,
  stockLeft,
  variantLabel,
  variantPrice,
  versionNumber,
} from "@/lib/catalog";
import { MAX_QUANTITY, useCart, type CartItem } from "@/lib/cart";
import { decorOfSelection } from "@/lib/decor";
import {
  colorLabel,
  customSizeLabel,
  needsPriceConfirmation,
  orderConfiguration,
  selectionLabel,
} from "@/lib/productConfig";
import { dimensionsOf, type Dimensions } from "@/lib/shots";

export interface CartLine {
  item: CartItem;
  /** Empty when the model is not in the catalogue any more. */
  product?: ProductData;
  name: string;
  /** How much place it takes, mm: the customer's own size or the one from the catalogue. */
  size?: Dimensions;
  /** Number of the version when cabinets of this size have different fillings. */
  version?: number;
  /** Size, material, version, chosen colour, own dimensions, comment, assembly. */
  label: string;
  /** Price of one piece with the discount, without assembly. */
  unitPrice: number;
  basePrice: number;
  /** Assembly of one piece, 0 when it was not ordered. */
  assemblyPrice: number;
  lineTotal: number;
  vatPercent: number;
  discountPercent?: number;
  /** Can be ordered right now: it has a price and there are enough pieces. */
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
  const { seriesBySlug } = useSeries();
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

      const version = versionNumber(product, variant);
      const decor = decorOfSelection(item.selection);
      const { width, depth, height } = item.selection ?? {};
      const usual = dimensionsOf(product ?? { slug: item.slug }, item.size);

      return {
        item,
        product,
        name: product
          ? nameWithSeries(localized(product.name, language), seriesBySlug(productSeries(product))?.name ?? "")
          : localized(item.nameI18n, language) || item.name,
        size: (width || usual) && {
          width: Number(width) || usual?.width || 0,
          depth: Number(depth) || usual?.depth || 0,
          height: Number(height) || usual?.height || 0,
        },
        version,
        label: [
          variant
            ? variantLabel(variant)
            : variantLabel({ size: item.size, material: item.material, sku: item.variantSku, price: 0, stock: 0 }),
          version && t("cart.version", { number: version }),
          // Carts saved before the choice became structured keep it as plain text.
          item.selection ? selectionLabel(item.selection, language, decor && t(`decor.${decor.id}`)) : item.color,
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
  }, [items, catalog, discounts, seriesBySlug, language, t]);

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

/** The same line in words, for the manager. Like the orders, it is always in Russian. */
export function toLeadItem({ item, product, version }: CartLine, seriesName: string): LeadItem {
  const variant = product?.variants?.find((v) => v.sku === item.variantSku);
  const own = customSizeLabel(item.selection, "ru");
  const size = (variant?.size ?? item.size)?.replace(/\*/g, " × ");
  const filling = version ? `, исполнение ${version}` : "";
  return {
    name: nameWithSeries(localized(product?.name ?? item.nameI18n, "ru") || item.name, seriesName),
    slug: item.slug,
    sku: item.variantSku,
    size: own ? `свой размер ${own}${filling}` : size ? `${size} мм${filling}` : undefined,
    material: variant?.material ?? item.material,
    color: item.selection ? colorLabel(item.selection, "ru") : item.color,
    note: item.selection?.note,
    quantity: item.quantity,
  };
}
