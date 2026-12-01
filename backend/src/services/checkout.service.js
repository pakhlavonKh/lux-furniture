// backend/src/services/checkout.service.js
import { isValidId } from "../config/prisma.js";
import { HttpError } from "../middleware/error_handler.js";
import { applyDiscount, findBestDiscount } from "./discount.service.js";

export const MAX_ITEM_QUANTITY = 99;
export const MAX_CART_LINES = 50;

/** Customer prices include VAT; this is only the VAT share for the receipt. */
export const vatShare = (amount, vatPercent = 12) =>
  Math.round(amount * (vatPercent / (100 + vatPercent)));

const localizedName = (name) =>
  typeof name === "string" ? name : name?.ru || name?.en || name?.uz || "Item";

/**
 * Validates the requested lines and normalises them to { productId, variantSku, quantity }.
 * Duplicate lines for the same variant are merged.
 */
export function normalizeRequestedItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, "Cart is empty", "EMPTY_CART");
  }
  if (rawItems.length > MAX_CART_LINES) {
    throw new HttpError(400, "Too many items in cart");
  }

  const merged = new Map();
  for (const raw of rawItems) {
    const productId = String(raw?.productId || "").trim();
    const variantSku = String(raw?.variantSku || "").trim();
    const quantity = Number(raw?.quantity);

    if (!isValidId(productId) || !variantSku) {
      throw new HttpError(400, "Invalid cart item", "INVALID_ITEM");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new HttpError(400, "Invalid quantity", "INVALID_ITEM");
    }

    const key = `${productId}:${variantSku}`;
    const existing = merged.get(key);
    merged.set(key, {
      productId,
      variantSku,
      quantity: (existing?.quantity || 0) + quantity,
    });
  }

  for (const item of merged.values()) {
    if (item.quantity > MAX_ITEM_QUANTITY) {
      throw new HttpError(400, "Quantity is too large", "INVALID_ITEM");
    }
  }

  return [...merged.values()];
}

/**
 * Prices an order from database products. Never trusts client prices.
 *
 * @param {Array} items        normalised items (see normalizeRequestedItems)
 * @param {Map}   productsById product documents keyed by id string
 * @param {Array} discounts    currently active discounts
 * @param {object} options     { requireIkpu } — fiscal receipts of online payments need IKPU
 */
export function priceOrder(items, productsById, discounts, { requireIkpu = false } = {}) {
  let subtotal = 0;
  let discountAmount = 0;
  const orderItems = [];
  const stockReservations = [];

  for (const item of items) {
    const product = productsById.get(item.productId);
    if (!product || product.isActive === false) {
      throw new HttpError(409, "Product is no longer available", "PRODUCT_UNAVAILABLE");
    }

    const variant = (product.variants || []).find(
      (v) => v.sku === item.variantSku && v.isActive !== false
    );
    if (!variant) {
      throw new HttpError(409, "Product option is no longer available", "VARIANT_UNAVAILABLE");
    }

    const price = Number(variant.price) > 0 ? Number(variant.price) : Number(product.basePrice);
    if (!(price > 0)) {
      // Catalog items without a price are shown as "price on request".
      throw new HttpError(409, "Price for this product is available on request", "PRICE_ON_REQUEST");
    }

    if (requireIkpu && !String(product.ikpu || "").trim()) {
      throw new HttpError(409, "This product cannot be paid online yet", "MISSING_IKPU");
    }

    const tracksStock = (product.availability || "in_stock") === "in_stock";
    if (tracksStock && Number(variant.stock || 0) < item.quantity) {
      throw new HttpError(409, "Not enough stock", "OUT_OF_STOCK");
    }

    const pid = product.id || product._id;
    const discount = findBestDiscount(discounts, pid);
    const unitPrice = applyDiscount(price, discount?.percentage || 0);
    const lineTotal = unitPrice * item.quantity;

    subtotal += lineTotal;
    discountAmount += (price - unitPrice) * item.quantity;

    orderItems.push({
      product: pid,
      nameSnapshot: localizedName(product.name),
      priceSnapshot: unitPrice,
      variantSnapshot: {
        sku: variant.sku,
        color: variant.color,
        size: variant.size,
        material: variant.material,
      },
      quantity: item.quantity,
      assemblySelected: false,
      assemblyPriceSnapshot: 0,
      totalItemPrice: lineTotal,
    });

    if (tracksStock) {
      stockReservations.push({
        productId: pid,
        sku: variant.sku,
        quantity: item.quantity,
      });
    }
  }

  return {
    orderItems,
    stockReservations,
    subtotal,
    discountAmount,
    vatAmount: vatShare(subtotal),
    grandTotal: subtotal,
  };
}

/**
 * Builds the delivery block from the saved profile. The profile address is a
 * free-form string ("Tashkent, Yunusabad, street 1"); the first part is the city.
 */
export function buildDeliveryAddress(user, comment) {
  const raw = String(user.address || "").trim();
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  const city = parts.length >= 2 ? parts[0] : "Toshkent";
  const rest = parts.length >= 2 ? parts.slice(1).join(", ") : raw;
  const note = String(comment || "").trim().slice(0, 500);

  return {
    fullName: String(user.name || "").trim() || "Customer",
    phone: String(user.phone || "").trim(),
    city,
    address: note ? `${rest}${rest ? ". " : ""}${note}` : rest,
  };
}
