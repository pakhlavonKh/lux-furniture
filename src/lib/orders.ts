// src/lib/orders.ts — helpers shared by the account pages.
import type { Language } from "@/contexts/LanguageContext";
import type { Order, OrderItem } from "@/hooks/profileHooks";
import { addToCart } from "@/lib/cart";
import { decorOfSelection } from "@/lib/decor";
import { cleanSelection, selectionLabel } from "@/lib/productConfig";

const KNOWN_STATUSES = ["created", "confirmed", "in_production", "ready", "shipped", "delivered", "cancelled"];

/** Translation key for an order status (falls back to "created"). */
export function orderStatusKey(status?: string): string {
  const s = (status || "").toLowerCase();
  return `orders.statuses.${KNOWN_STATUSES.includes(s) ? s : "created"}`;
}

/** What the customer follows. Furniture is made first and only then sent. */
export const ORDER_TIMELINE = ["created", "confirmed", "in_production", "shipped", "delivered"];

/** Index in ORDER_TIMELINE, -1 for a cancelled order. "Ready" is the end of the production step. */
export function orderTimelineStep(status?: string): number {
  const s = (status || "").toLowerCase();
  if (s === "cancelled") return -1;
  return Math.max(0, ORDER_TIMELINE.indexOf(s === "ready" ? "in_production" : s));
}

export function orderStatusTone(status?: string): "processing" | "on-way" | "delivered" | "cancelled" {
  const s = (status || "").toLowerCase();
  if (s === "shipped") return "on-way";
  if (s === "delivered") return "delivered";
  if (s === "cancelled") return "cancelled";
  return "processing";
}

const productOf = (item?: OrderItem) =>
  item && typeof item.product === "object" && item.product ? item.product : undefined;

/** What components/catalog/ProductPicture.tsx needs to show the item in the ordered decor. */
export function orderItemPicture(item: OrderItem) {
  const product = productOf(item);
  return {
    product: { slug: product?.slug ?? "", images: product?.images, subcategory: undefined },
    size: item.variantSnapshot?.size,
    sku: item.variantSnapshot?.sku,
    decor: decorOfSelection(cleanSelection(item.configuration?.selection))?.id,
  };
}

/** Size, material, chosen colour, own dimensions, comment. */
export function orderItemLabel(item: OrderItem, language: Language): string {
  const { size, material, color } = item.variantSnapshot || {};
  const configuration = item.configuration;
  const selection = cleanSelection(configuration?.selection);
  return [
    size?.replace(/\*/g, " × "),
    material,
    color,
    selection
      ? selectionLabel(selection, language)
      : [configuration?.color, configuration?.customSize, configuration?.note].filter(Boolean).join(" · "),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function orderTitle(order?: Order): string {
  const item = order?.items?.[0];
  if (!item) return order?.orderNumber || "";
  const extra = (order?.items?.length || 0) > 1 ? ` +${(order?.items?.length || 1) - 1}` : "";
  return `${item.nameSnapshot}${extra}`;
}

/**
 * "Order again": puts the items of a past order back into the cart. Prices are
 * re-checked on the cart page and at checkout. Returns how many lines were added.
 */
export function addOrderToCart(order: Order): number {
  let added = 0;
  for (const item of order.items || []) {
    const product = productOf(item);
    const productId = product?._id || (typeof item.product === "string" ? item.product : undefined);
    const sku = item.variantSnapshot?.sku;
    if (!productId || !sku) continue;
    addToCart(
      {
        productId,
        slug: product?.slug || "",
        name: item.nameSnapshot,
        nameI18n: typeof product?.name === "object" ? product.name : undefined,
        price: item.priceSnapshot || 0,
        image: product?.images?.[0]?.url || "",
        variantSku: sku,
        size: item.variantSnapshot?.size,
        material: item.variantSnapshot?.material,
        color: item.configuration?.color,
        selection: cleanSelection(item.configuration?.selection),
        assembly: item.assemblySelected,
      },
      item.quantity || 1
    );
    added++;
  }
  return added;
}
