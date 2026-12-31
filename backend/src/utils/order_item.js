// backend/src/utils/order_item.js

const readableSize = (size) => String(size || "").replace(/\*/g, " × ");

/**
 * Everything the workshop needs to know about an order line besides its name:
 * "1600 × 900 × 750, ЛДСП, Белый платинум (W980), own size 2400 × 1200 × 760 мм".
 */
export function describeOrderItem(item) {
  const variant = item?.variantSnapshot || {};
  const configuration = item?.configuration || {};
  return [
    readableSize(variant.size),
    variant.material,
    variant.color,
    configuration.color,
    configuration.customSize ? `own size: ${configuration.customSize}` : "",
    configuration.note ? `note: ${configuration.note}` : "",
    item?.assemblySelected ? "with assembly" : "",
    configuration.priceToConfirm ? "price to be confirmed" : "",
  ]
    .filter(Boolean)
    .join(", ");
}
