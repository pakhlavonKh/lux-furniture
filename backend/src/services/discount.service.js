// backend/src/services/discount.service.js

/**
 * Prisma filter for discounts that apply right now. Used by the public API and by
 * checkout so the price a customer sees is the price they are charged.
 * A discount without startDate counts as already started.
 */
export const activeDiscountFilter = (now = new Date()) => ({
  isActive: true,
  AND: [
    { OR: [{ startDate: null }, { startDate: { lte: now } }] },
    { OR: [{ endDate: null }, { endDate: { gte: now } }] },
  ],
});

/** Highest discount (percent) that lists this product (or promo-code match), or null. */
export const findBestDiscount = (discounts, productId, promoCode = null) => {
  const id = String(productId);
  const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : null;
  let best = null;
  for (const discount of discounts) {
    if (!(discount.percentage > 0)) continue;
    const ids = Array.isArray(discount.productIds) ? discount.productIds.map(String) : [];
    const code = discount.code ? String(discount.code).trim().toUpperCase() : null;

    if (code) {
      // Code-gated discounts only apply when the customer supplies the matching promo code.
      if (!normalizedPromo || code !== normalizedPromo) continue;
      // If productIds is empty on a promo code discount, it applies to all products.
      if (ids.length > 0 && !ids.includes(id)) continue;
    } else {
      if (!ids.includes(id)) continue;
    }

    if (!best || discount.percentage > best.percentage) best = discount;
  }
  return best;
};

/** Finds an active discount matching the given promo code, or null. */
export const findPromoDiscount = (discounts, promoCode) => {
  const normalized = String(promoCode || "").trim().toUpperCase();
  if (!normalized) return null;
  return (
    discounts.find(
      (d) => d.code && String(d.code).trim().toUpperCase() === normalized && d.percentage > 0
    ) || null
  );
};

export const applyDiscount = (price, percentage) =>
  percentage > 0 ? Math.round(price * (1 - percentage / 100)) : price;
