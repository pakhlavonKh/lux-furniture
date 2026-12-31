// Run: npm test (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildDeliveryAddress,
  normalizeConfiguration,
  normalizeRequestedItems,
  priceOrder,
  vatShare,
} from "../src/services/checkout.service.js";
import { activeDiscountFilter, applyDiscount, findBestDiscount } from "../src/services/discount.service.js";
import { safe_equal } from "../src/utils/encryption.js";

const ID_A = "6b0e61dd07e986037c8b0962";
const ID_B = "6b0e61dd07e986037c8b0963";

const product = (overrides = {}) => ({
  _id: ID_A,
  name: { ru: "Стол офисный", en: "Desk", uz: "Stol" },
  basePrice: 1_000_000,
  ikpu: "12345678901234567",
  isActive: true,
  availability: "made_to_order",
  variants: [
    { sku: "SKU-1", size: "1600*900*750", price: 1_000_000, stock: 0, isActive: true },
    { sku: "SKU-2", size: "1800*900*750", price: 1_200_000, stock: 0, isActive: true },
  ],
  ...overrides,
});

const byId = (...products) => new Map(products.map((p) => [String(p._id), p]));

test("normalizeRequestedItems merges duplicate lines and validates input", () => {
  const items = normalizeRequestedItems([
    { productId: ID_A, variantSku: "SKU-1", quantity: 1 },
    { productId: ID_A, variantSku: "SKU-1", quantity: 2 },
    { productId: ID_B, variantSku: "X", quantity: 1 },
  ]);
  assert.deepEqual(items, [
    { productId: ID_A, variantSku: "SKU-1", quantity: 3, assemblySelected: false },
    { productId: ID_B, variantSku: "X", quantity: 1, assemblySelected: false },
  ]);

  assert.throws(() => normalizeRequestedItems([]), { code: "EMPTY_CART" });
  assert.throws(() => normalizeRequestedItems([{ productId: "not-an-id", variantSku: "A", quantity: 1 }]), { code: "INVALID_ITEM" });
  assert.throws(() => normalizeRequestedItems([{ productId: ID_A, variantSku: "A", quantity: 0 }]), { code: "INVALID_ITEM" });
  assert.throws(() => normalizeRequestedItems([{ productId: ID_A, variantSku: "A", quantity: 1.5 }]), { code: "INVALID_ITEM" });
  assert.throws(() => normalizeRequestedItems([{ productId: ID_A, variantSku: "A", quantity: 100 }]), { code: "INVALID_ITEM" });
});

test("priceOrder takes prices from the database, never from the client", () => {
  const result = priceOrder(
    [{ productId: ID_A, variantSku: "SKU-2", quantity: 2, price: 1 }],
    byId(product()),
    []
  );
  assert.equal(result.subtotal, 2_400_000);
  assert.equal(result.grandTotal, 2_400_000);
  assert.equal(result.orderItems[0].priceSnapshot, 1_200_000);
  assert.equal(result.orderItems[0].nameSnapshot, "Стол офисный");
  assert.equal(result.vatAmount, vatShare(2_400_000));
});

test("priceOrder refuses price-on-request, inactive and unknown items", () => {
  const onRequest = product({ basePrice: 0, variants: [{ sku: "SKU-1", price: 0, stock: 0, isActive: true }] });
  assert.throws(
    () => priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }], byId(onRequest), []),
    { code: "PRICE_ON_REQUEST" }
  );
  assert.throws(
    () => priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }], byId(product({ isActive: false })), []),
    { code: "PRODUCT_UNAVAILABLE" }
  );
  assert.throws(
    () => priceOrder([{ productId: ID_A, variantSku: "NOPE", quantity: 1 }], byId(product()), []),
    { code: "VARIANT_UNAVAILABLE" }
  );
  assert.throws(
    () => priceOrder([{ productId: ID_B, variantSku: "SKU-1", quantity: 1 }], byId(product()), []),
    { code: "PRODUCT_UNAVAILABLE" }
  );
});

test("priceOrder checks stock only for in-stock products and requires IKPU for online payment", () => {
  const inStock = product({
    availability: "in_stock",
    variants: [{ sku: "SKU-1", price: 1_000_000, stock: 1, isActive: true }],
  });
  assert.throws(
    () => priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 2 }], byId(inStock), []),
    { code: "OUT_OF_STOCK" }
  );
  const ok = priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }], byId(inStock), []);
  assert.deepEqual(ok.stockReservations, [{ productId: ID_A, sku: "SKU-1", quantity: 1 }]);

  // made_to_order: no stock reservation
  const madeToOrder = priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 5 }], byId(product()), []);
  assert.deepEqual(madeToOrder.stockReservations, []);

  assert.throws(
    () =>
      priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }], byId(product({ ikpu: "" })), [], {
        requireIkpu: true,
      }),
    { code: "MISSING_IKPU" }
  );
});

test("priceOrder applies the best active discount for the product", () => {
  const discounts = [
    { productIds: [ID_A], percentage: 10, isActive: true },
    { productIds: [ID_A], percentage: 25, isActive: true },
    { productIds: [ID_B], percentage: 50, isActive: true },
  ];
  const result = priceOrder([{ productId: ID_A, variantSku: "SKU-1", quantity: 2 }], byId(product()), discounts);
  assert.equal(result.orderItems[0].priceSnapshot, 750_000);
  assert.equal(result.subtotal, 1_500_000);
  assert.equal(result.discountAmount, 500_000);
});

test("discount helpers", () => {
  assert.equal(findBestDiscount([{ productIds: [ID_A], percentage: 0 }], ID_A), null);
  assert.equal(applyDiscount(1000, 15), 850);
  assert.equal(applyDiscount(1000, 0), 1000);

  const filter = activeDiscountFilter(new Date("2026-12-01T00:00:00Z"));
  assert.equal(filter.isActive, true);
  // A discount without startDate must count as started (the storefront shows it).
  assert.ok(filter.AND[0].OR.some((c) => c.startDate === null));

  // PostgreSQL UUID product IDs must pass validation.
  const uuidItems = normalizeRequestedItems([
    { productId: "550e8400-e29b-41d4-a716-446655440000", variantSku: "SKU-1", quantity: 1 },
  ]);
  assert.equal(uuidItems.length, 1);
});

test("buildDeliveryAddress uses the profile and appends the comment", () => {
  const address = buildDeliveryAddress(
    { name: "Ali", phone: "+998901234567", address: "Toshkent, Yunusobod, 5-uy" },
    "  call 1h before  "
  );
  assert.deepEqual(address, {
    fullName: "Ali",
    phone: "+998901234567",
    city: "Toshkent",
    address: "Yunusobod, 5-uy. call 1h before",
  });
});

test("buildDeliveryAddress never makes a city up", () => {
  const split = (address) => {
    const block = buildDeliveryAddress({ name: "Ali", phone: "1", address });
    return [block.city, block.address];
  };
  // No comma, the city is still recognised.
  assert.deepEqual(split("Самарканд Регистан 5"), ["Самарканд", "Регистан 5"]);
  assert.deepEqual(split("г. Самарканд, ул. Регистан 5"), ["г. Самарканд", "ул. Регистан 5"]);
  assert.deepEqual(split("Andijon"), ["Andijon", ""]);
  // No city typed: it stays empty and nothing is lost.
  assert.deepEqual(split("Chilonzor 9"), ["", "Chilonzor 9"]);
  assert.deepEqual(split("Amir Temur 5, kv 3"), ["", "Amir Temur 5, kv 3"]);
  assert.deepEqual(split("Ташкентская 5"), ["", "Ташкентская 5"]);
  assert.deepEqual(split(""), ["", ""]);
});

const white = { color: "Белый платинум (W980)", selection: { colorMode: "single", primary: "white-platinum" } };
const wenge = { color: "Венге Магия (H1137)", selection: { colorMode: "single", primary: "wenge-magic" } };
const line = (configuration, quantity = 1, extra = {}) => ({
  productId: ID_A,
  variantSku: "SKU-1",
  quantity,
  configuration,
  ...extra,
});

test("the same desk in two colours stays two lines, the same colour is merged", () => {
  const items = normalizeRequestedItems([line(white), line(wenge, 2), line(white, 3)]);
  assert.deepEqual(
    items.map((i) => [i.configuration.color, i.quantity]),
    [
      [white.color, 4],
      [wenge.color, 2],
    ]
  );
  // Assembly is ordered for one line only, so it must not spread to the other.
  const assembly = normalizeRequestedItems([line(white), line(white, 1, { assemblySelected: true })]);
  assert.deepEqual(assembly.map((i) => i.assemblySelected), [false, true]);
});

test("the chosen colour, own size and comment reach the order", () => {
  const [item] = normalizeRequestedItems([
    line({
      color: `  ${white.color} `,
      customSize: "2400 × 1200 × 760 мм",
      note: "вырез под кабель",
      selection: { ...white.selection, width: "2400", unknown: "x" },
      price: 1,
    }),
  ]);
  const { orderItems, priceToConfirm } = priceOrder([item], byId(product()), []);
  assert.deepEqual(orderItems[0].configuration, {
    color: white.color,
    customSize: "2400 × 1200 × 760 мм",
    note: "вырез под кабель",
    selection: { colorMode: "single", primary: "white-platinum", width: "2400" },
    priceToConfirm: true,
  });
  assert.equal(priceToConfirm, true);
  assert.equal(priceOrder(normalizeRequestedItems([line(white)]), byId(product()), []).priceToConfirm, false);
  for (const nothing of [undefined, null, {}, "x", [], { color: "  " }]) {
    assert.equal(normalizeConfiguration(nothing), null);
  }
});

test("stock is counted per variant, not per line", () => {
  const inStock = product({
    availability: "in_stock",
    variants: [{ sku: "SKU-1", price: 1_000_000, stock: 3, isActive: true }],
  });
  const items = normalizeRequestedItems([line(white, 2), line(wenge, 2)]);
  assert.throws(() => priceOrder(items, byId(inStock), []), { code: "OUT_OF_STOCK" });

  const fits = priceOrder(normalizeRequestedItems([line(white, 2), line(wenge)]), byId(inStock), []);
  assert.deepEqual(fits.stockReservations, [{ productId: ID_A, sku: "SKU-1", quantity: 3 }]);
});

test("a promo code does not add up with the product discount: the larger one wins", () => {
  const own = { productIds: [ID_A], percentage: 15 };
  const items = [{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }];
  const price = (promo) =>
    priceOrder(items, byId(product()), [own, { code: "OFFICE", percentage: promo, productIds: [] }], {
      promoCode: "office",
    });

  const smaller = price(10);
  assert.equal(smaller.grandTotal, 850_000);
  assert.deepEqual(smaller.promo, { code: "OFFICE", percentage: 10, applied: false });

  const larger = price(20);
  assert.equal(larger.grandTotal, 800_000);
  assert.equal(larger.promo.applied, true);
  assert.deepEqual(larger.orderItems[0].discountSnapshot, { percentage: 20, code: "OFFICE" });
});

test("VAT follows the rate of each product", () => {
  const zeroRated = { ...product(), _id: ID_B, vatPercent: 0 };
  const result = priceOrder(
    [
      { productId: ID_A, variantSku: "SKU-1", quantity: 1 },
      { productId: ID_B, variantSku: "SKU-1", quantity: 1 },
    ],
    byId(product({ vatPercent: 12 }), zeroRated),
    []
  );
  assert.equal(result.vatAmount, vatShare(1_000_000, 12));
});

test("vatShare extracts the 12% VAT included in the price", () => {
  assert.equal(vatShare(1_120_000), 120_000);
});

test("safe_equal is false for missing secrets", () => {
  assert.equal(safe_equal("abc", "abc"), true);
  assert.equal(safe_equal("abc", "abd"), false);
  assert.equal(safe_equal(undefined, undefined), false);
  assert.equal(safe_equal("", ""), false);
});

test("priceOrder applies promo codes and rejects invalid ones", () => {
  const promo = { code: "OFFICE10", percentage: 10, productIds: [] };
  const withoutCode = priceOrder(
    [{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }],
    byId(product()),
    [promo]
  );
  assert.equal(withoutCode.grandTotal, 1_000_000);

  const withCode = priceOrder(
    [{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }],
    byId(product()),
    [promo],
    { promoCode: "office10" }
  );
  assert.equal(withCode.discountAmount, 100_000);
  assert.equal(withCode.grandTotal, 900_000);

  assert.throws(
    () =>
      priceOrder(
        [{ productId: ID_A, variantSku: "SKU-1", quantity: 1 }],
        byId(product()),
        [promo],
        { promoCode: "NOPE" }
      ),
    { code: "INVALID_PROMO_CODE" }
  );
});

test("priceOrder adds assembly fee when assemblySelected and assemblyAvailable", () => {
  const p = product({ assemblyAvailable: true, assemblyPrice: 50_000 });
  const res = priceOrder(
    [{ productId: ID_A, variantSku: "SKU-1", quantity: 2, assemblySelected: true }],
    byId(p),
    []
  );
  assert.equal(res.subtotal, 2_000_000);
  assert.equal(res.assemblyTotal, 100_000);
  assert.equal(res.grandTotal, 2_100_000);
  assert.equal(res.orderItems[0].assemblySelected, true);
  assert.equal(res.orderItems[0].assemblyPriceSnapshot, 50_000);
});
