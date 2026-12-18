// backend/src/services/checkout.service.js
import { isValidId } from "../config/prisma.js";
import { HttpError } from "../middleware/error_handler.js";
import { normalizeUzPhone } from "../utils/phone.js";
import { applyDiscount, findBestDiscount, findPromoDiscount } from "./discount.service.js";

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
      assemblySelected: Boolean(raw?.assemblySelected || existing?.assemblySelected),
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
export function priceOrder(items, productsById, discounts, { requireIkpu = false, promoCode = null } = {}) {
  let subtotal = 0;
  let discountAmount = 0;
  let assemblyTotal = 0;
  const orderItems = [];
  const stockReservations = [];

  if (promoCode && !findPromoDiscount(discounts, promoCode)) {
    throw new HttpError(400, "Invalid or expired promo code", "INVALID_PROMO_CODE");
  }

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
    const discount = findBestDiscount(discounts, pid, promoCode);
    const unitPrice = applyDiscount(price, discount?.percentage || 0);
    const assemblySelected = Boolean(item.assemblySelected && product.assemblyAvailable);
    const assemblyPriceSnapshot = assemblySelected ? Math.max(0, Number(product.assemblyPrice || 0)) : 0;
    const lineAssembly = assemblyPriceSnapshot * item.quantity;
    const lineTotal = unitPrice * item.quantity + lineAssembly;

    subtotal += unitPrice * item.quantity;
    assemblyTotal += lineAssembly;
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
      assemblySelected,
      assemblyPriceSnapshot,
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

  const grandTotal = subtotal + assemblyTotal;

  return {
    orderItems,
    stockReservations,
    subtotal,
    assemblyTotal,
    discountAmount,
    vatAmount: vatShare(grandTotal),
    grandTotal,
  };
}

const cleanText = (value, max) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";

/**
 * Who receives the order. The checkout form sends { name, phone, address } (prefilled from
 * the profile for signed-in customers); anything left out falls back to the profile.
 * The address is optional: the manager confirms it on the phone call.
 * Throws when the name or a valid phone is missing.
 */
export function resolveContact(user, rawContact) {
  const src = rawContact && typeof rawContact === "object" ? rawContact : {};

  const name = cleanText(src.name, 100) || cleanText(user?.name, 100);
  if (name.length < 2) {
    throw new HttpError(400, "Name is required", "NAME_REQUIRED");
  }

  const typedPhone = typeof src.phone === "string" && src.phone.trim() !== "" ? src.phone : null;
  const rawPhone = typedPhone ?? user?.phone ?? "";
  if (!String(rawPhone).trim()) {
    throw new HttpError(400, "Phone number is required", "MISSING_PHONE");
  }
  const phone = normalizeUzPhone(rawPhone) || (typedPhone ? null : String(rawPhone).trim());
  if (!phone) {
    throw new HttpError(400, "Invalid phone number", "PHONE_INVALID");
  }

  const address =
    typeof src.address === "string" ? cleanText(src.address, 500) : cleanText(user?.address, 500);

  return { name, phone, address };
}

/**
 * Builds the delivery block from the contact (or a saved profile). The profile address is a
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
