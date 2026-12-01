// src/lib/orders.ts — helpers shared by the account pages.
import type { Order, OrderItem } from "@/hooks/profileHooks";
import { resolveMediaUrl } from "@/lib/api";
import { addToCart } from "@/lib/cart";

const KNOWN_STATUSES = ["created", "confirmed", "in_production", "ready", "shipped", "delivered", "cancelled"];

/** Translation key for an order status (falls back to "created"). */
export function orderStatusKey(status?: string): string {
  const s = (status || "").toLowerCase();
  return `orders.statuses.${KNOWN_STATUSES.includes(s) ? s : "created"}`;
}

/** Step of the 4-step timeline: received → confirmed → on the way → delivered (-1 = cancelled). */
export function orderTimelineStep(status?: string): number {
  const s = (status || "").toLowerCase();
  if (s === "cancelled") return -1;
  if (s === "confirmed") return 1;
  if (s === "in_production" || s === "ready" || s === "shipped") return 2;
  if (s === "delivered") return 3;
  return 0;
}

export function orderStatusTone(status?: string): "processing" | "on-way" | "delivered" | "cancelled" {
  const s = (status || "").toLowerCase();
  if (s === "in_production" || s === "ready" || s === "shipped") return "on-way";
  if (s === "delivered") return "delivered";
  if (s === "cancelled") return "cancelled";
  return "processing";
}

const productOf = (item?: OrderItem) =>
  item && typeof item.product === "object" && item.product ? item.product : undefined;

export function orderItemImage(item?: OrderItem): string {
  const images = productOf(item)?.images || [];
  const image = images.find((i) => i.isPrimary) || images[0];
  return resolveMediaUrl(image?.url);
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
        color: item.variantSnapshot?.color,
        material: item.variantSnapshot?.material,
      },
      item.quantity || 1
    );
    added++;
  }
  return added;
}
