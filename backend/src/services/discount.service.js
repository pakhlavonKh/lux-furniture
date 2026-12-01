// backend/src/services/discount.service.js

/**
 * Mongo filter for discounts that apply right now. Used by the public API and by
 * checkout so the price a customer sees is the price they are charged.
 * A discount without startDate counts as already started.
 */
export const activeDiscountFilter = (now = new Date()) => ({
  isActive: true,
  $and: [
    {
      $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }],
    },
    {
      $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }],
    },
  ],
});

/** Highest discount (percent) that lists this product, or null. */
export const findBestDiscount = (discounts, productId) => {
  const id = String(productId);
  let best = null;
  for (const discount of discounts) {
    const ids = Array.isArray(discount.productIds) ? discount.productIds.map(String) : [];
    if (!ids.includes(id)) continue;
    if (!(discount.percentage > 0)) continue;
    if (!best || discount.percentage > best.percentage) best = discount;
  }
  return best;
};

export const applyDiscount = (price, percentage) =>
  percentage > 0 ? Math.round(price * (1 - percentage / 100)) : price;
