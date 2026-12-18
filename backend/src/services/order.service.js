// backend/src/services/order.service.js
import prisma, { isValidId, withMongoId } from "../config/prisma.js";
import { HttpError } from "../middleware/error_handler.js";

export const ORDER_STATUSES = [
  "created",
  "confirmed",
  "in_production",
  "ready",
  "shipped",
  "delivered",
  "cancelled",
];

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

/**
 * Updates an order's orderStatus and/or paymentStatus inside a transaction.
 * When transitioning an active order to "cancelled", reserved stock for in_stock
 * products is restored and salesCount is decremented.
 */
export async function updateOrderStatus(orderId, { orderStatus, paymentStatus } = {}) {
  if (!isValidId(orderId)) {
    throw new HttpError(404, "Order not found");
  }

  if (orderStatus !== undefined && !ORDER_STATUSES.includes(orderStatus)) {
    throw new HttpError(400, `Invalid orderStatus. Allowed: ${ORDER_STATUSES.join(", ")}`, "INVALID_ORDER_STATUS");
  }

  if (paymentStatus !== undefined && !PAYMENT_STATUSES.includes(paymentStatus)) {
    throw new HttpError(400, `Invalid paymentStatus. Allowed: ${PAYMENT_STATUSES.join(", ")}`, "INVALID_PAYMENT_STATUS");
  }

  if (orderStatus === undefined && paymentStatus === undefined) {
    throw new HttpError(400, "No status fields provided");
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: { id: true, email: true, name: true, phone: true },
        },
      },
    });

    if (!existing) {
      throw new HttpError(404, "Order not found");
    }

    if (existing.orderStatus === "cancelled" && orderStatus && orderStatus !== "cancelled") {
      throw new HttpError(409, "Cancelled orders cannot be reopened", "ORDER_CANCELLED");
    }

    const isCancelling = orderStatus === "cancelled" && existing.orderStatus !== "cancelled";

    if (isCancelling && Array.isArray(existing.items)) {
      for (const item of existing.items) {
        const productId =
          typeof item.product === "object" && item.product !== null
            ? item.product.id || item.product._id
            : item.product;
        const sku = item.variantSnapshot?.sku;
        const qty = Number(item.quantity || 0);
        if (!productId || !isValidId(productId) || qty <= 0) continue;

        const rows = await tx.$queryRaw`
          SELECT id, availability, variants, "salesCount" FROM products WHERE id = ${productId} FOR UPDATE
        `;
        const row = rows[0];
        if (!row) continue;

        const updates = {
          salesCount: Math.max(0, Number(row.salesCount || 0) - qty),
        };

        if ((row.availability || "in_stock") === "in_stock" && sku) {
          const variants = Array.isArray(row.variants) ? [...row.variants] : [];
          const idx = variants.findIndex((v) => v.sku === sku);
          if (idx !== -1) {
            variants[idx] = { ...variants[idx], stock: Number(variants[idx].stock || 0) + qty };
            updates.variants = variants;
            updates.totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
          }
        }

        await tx.product.update({
          where: { id: productId },
          data: updates,
        });
      }
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        ...(orderStatus !== undefined ? { orderStatus } : {}),
        ...(paymentStatus !== undefined ? { paymentStatus } : {}),
      },
      include: {
        user: {
          select: { id: true, email: true, name: true, phone: true },
        },
      },
    });

    const mapped = withMongoId(updated);
    if (updated.user) mapped.user = withMongoId(updated.user);
    return mapped;
  });
}
