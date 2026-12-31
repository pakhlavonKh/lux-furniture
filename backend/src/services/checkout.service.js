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

/** Each product has its own VAT rate (admin panel); 12% is the default. */
const vatRate = (product) => {
  const rate = Number(product.vatPercent ?? 12);
  return Number.isFinite(rate) && rate >= 0 ? rate : 12;
};

const localizedName = (name) =>
  typeof name === "string" ? name : name?.ru || name?.en || name?.uz || "Item";

const cleanText = (value, max) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";

/** What the manager reads in the order, the admin panel and Telegram. */
const CONFIGURATION_LIMITS = { color: 200, customSize: 120, note: 300 };
/** What the storefront needs to put the same choice back into the cart ("order again"). */
const SELECTION_KEYS = [
  "colorMode",
  "primary",
  "secondary",
  "customColor",
  "width",
  "depth",
  "height",
  "note",
];

/**
 * The customer's choice on top of the catalogue variant: decor, own dimensions, a comment.
 * Free text from the browser, so it is only cleaned and shortened, never used for pricing.
 * Returns null when nothing was chosen.
 */
export function normalizeConfiguration(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const configuration = {};
  for (const [key, max] of Object.entries(CONFIGURATION_LIMITS)) {
    const text = cleanText(raw[key], max);
    if (text) configuration[key] = text;
  }
  if (Object.keys(configuration).length === 0) return null;

  const selection = {};
  for (const key of SELECTION_KEYS) {
    const text = cleanText(raw.selection?.[key], 300);
    if (text) selection[key] = text;
  }
  if (Object.keys(selection).length > 0) configuration.selection = selection;

  // Own dimensions, a decor outside the five standard ones or a special request change the
  // price: the catalogue price is only a starting point until the manager confirms it.
  if (configuration.customSize || configuration.note || selection.colorMode === "custom") {
    configuration.priceToConfirm = true;
  }
  return configuration;
}

/**
 * Validates the requested lines and normalises them to { productId, variantSku, quantity }.
 * Lines are merged only when everything matches: the variant, the chosen colour and size,
 * and the assembly service. A white desk and a wenge desk stay two separate lines.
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

    const assemblySelected = Boolean(raw?.assemblySelected);
    const configuration = normalizeConfiguration(raw?.configuration);
    const key = [productId, variantSku, assemblySelected, JSON.stringify(configuration)].join(":");
    const existing = merged.get(key);
    merged.set(key, {
      productId,
      variantSku,
      quantity: (existing?.quantity || 0) + quantity,
      assemblySelected,
      ...(configuration ? { configuration } : {}),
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
 * @param {object} options     { requireIkpu, promoCode } — fiscal receipts of online payments need IKPU
 *
 * Discounts do not add up: each line gets the largest one, be it the product's own discount
 * or the promo code.
 */
export function priceOrder(items, productsById, discounts, { requireIkpu = false, promoCode = null } = {}) {
  let subtotal = 0;
  let discountAmount = 0;
  let assemblyTotal = 0;
  let vat = 0;
  let promoApplied = false;
  const orderItems = [];
  // The same variant can come in several lines (different colours): stock is counted per variant.
  const reservedBySku = new Map();

  const promo = promoCode ? findPromoDiscount(discounts, promoCode) : null;
  if (promoCode && !promo) {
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

    const pid = product.id || product._id;
    const tracksStock = (product.availability || "in_stock") === "in_stock";
    if (tracksStock) {
      const stockKey = `${pid}:${variant.sku}`;
      const quantity = (reservedBySku.get(stockKey)?.quantity || 0) + item.quantity;
      if (Number(variant.stock || 0) < quantity) {
        throw new HttpError(409, "Not enough stock", "OUT_OF_STOCK");
      }
      reservedBySku.set(stockKey, { productId: pid, sku: variant.sku, quantity });
    }

    const discount = findBestDiscount(discounts, pid, promoCode);
    // A discount with a code is only ever chosen when it matches the promo code.
    if (discount?.code) promoApplied = true;
    const unitPrice = applyDiscount(price, discount?.percentage || 0);
    const assemblySelected = Boolean(item.assemblySelected && product.assemblyAvailable);
    const assemblyPriceSnapshot = assemblySelected ? Math.max(0, Number(product.assemblyPrice || 0)) : 0;
    const lineAssembly = assemblyPriceSnapshot * item.quantity;
    const lineTotal = unitPrice * item.quantity + lineAssembly;

    subtotal += unitPrice * item.quantity;
    assemblyTotal += lineAssembly;
    discountAmount += (price - unitPrice) * item.quantity;
    vat += lineTotal * (vatRate(product) / (100 + vatRate(product)));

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
      ...(item.configuration ? { configuration: item.configuration } : {}),
      ...(discount
        ? { discountSnapshot: { percentage: discount.percentage, code: discount.code || null } }
        : {}),
      quantity: item.quantity,
      assemblySelected,
      assemblyPriceSnapshot,
      totalItemPrice: lineTotal,
    });
  }

  return {
    orderItems,
    stockReservations: [...reservedBySku.values()],
    subtotal,
    assemblyTotal,
    discountAmount,
    vatAmount: Math.round(vat),
    grandTotal: subtotal + assemblyTotal,
    priceToConfirm: orderItems.some((i) => i.configuration?.priceToConfirm),
    promo: promo ? { code: promo.code, percentage: promo.percentage, applied: promoApplied } : null,
  };
}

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

/** Regions and larger cities as customers write them (Uzbek, Russian, English spelling). */
const PLACES =
  /^(?:г\.?\s*|город\s+|sh\.?\s*)?(?:toshkent|tashkent|ташкент|samarqand|samarkand|самарканд|buxoro|bukhara|бухар[аы]|andijon|andijan|андижан|farg['‘’ʻ`]?ona|fergana|фергана|namangan|наманган|qarshi|karshi|карши|qashqadaryo|кашкадарья|termiz|termez|термез|surxondaryo|сурхандарья|jizzax|jizzakh|джизак|guliston|gulistan|гулистан|sirdaryo|сырдарья|navoiy|navoi|навои|urganch|urgench|ургенч|xorazm|khorezm|хорезм|nukus|нукус|qo['‘’ʻ`]?qon|kokand|коканд|chirchiq|chirchik|чирчик|angren|ангрен|olmaliq|almalyk|алмалык|marg['‘’ʻ`]?ilon|margilan|маргилан)(?![\p{L}\p{N}])/iu;

/**
 * Splits a free-form address into a city and the rest. The city is taken only when it is really
 * there: a first part without house numbers ("Toshkent, Yunusobod, 5-uy") or a known place at the
 * start ("Самарканд Регистан 5"). Otherwise it stays empty and the manager sees what was typed.
 */
export function splitAddress(value) {
  const raw = String(value || "").trim();
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2 && !/\d/.test(parts[0])) {
    return { city: parts[0], rest: parts.slice(1).join(", ") };
  }
  const place = raw.match(PLACES)?.[0];
  if (place) return { city: place.trim(), rest: raw.slice(place.length).replace(/^[\s,.]+/, "") };
  return { city: "", rest: raw };
}

/** Builds the delivery block from the contact (or a saved profile). */
export function buildDeliveryAddress(user, comment) {
  const { city, rest } = splitAddress(user.address);
  const note = String(comment || "").trim().slice(0, 500);

  return {
    fullName: String(user.name || "").trim() || "Customer",
    phone: String(user.phone || "").trim(),
    city,
    address: note ? `${rest}${rest ? ". " : ""}${note}` : rest,
  };
}
