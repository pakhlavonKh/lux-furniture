// Run: npm test (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { endOfShopDay, startOfShopDay } from "../src/utils/dates.js";
import { describeOrderItem } from "../src/utils/order_item.js";
import { isSessionCurrent } from "../src/models/user_model.js";
import { collectionKey } from "../src/models/collection.model.js";
import telegramService from "../src/services/telegram_service.js";
import { jwtSecretProblem } from "../src/config/config.js";

test("campaign dates are whole days in Tashkent", () => {
  assert.equal(startOfShopDay("2026-12-31").toISOString(), "2026-12-30T19:00:00.000Z");
  assert.equal(endOfShopDay("2026-12-31").toISOString(), "2026-12-31T18:59:59.999Z");
  // A full timestamp is kept as is, an empty field means "no limit".
  assert.equal(endOfShopDay("2026-12-31T10:00:00.000Z").toISOString(), "2026-12-31T10:00:00.000Z");
  assert.equal(endOfShopDay(""), null);
  assert.equal(startOfShopDay("not a date"), null);
});

test("sessions opened before a password reset are closed", () => {
  const changed = new Date("2026-12-31T12:00:00.700Z");
  const at = (iso) => Math.floor(new Date(iso).getTime() / 1000);
  assert.equal(isSessionCurrent({ password_changed_at: changed }, at("2026-12-31T11:59:59Z")), false);
  assert.equal(isSessionCurrent({ password_changed_at: changed }, at("2026-12-31T12:00:00Z")), true);
  assert.equal(isSessionCurrent({ password_changed_at: null }, 1), true);
});

test("a collection name becomes a page address", () => {
  assert.equal(collectionKey("  Loft  Line "), "loft-line");
});

const orderItem = {
  nameSnapshot: "Стол офисный",
  quantity: 1,
  totalItemPrice: 4_500_000,
  variantSnapshot: { sku: "SKU-1", size: "1600*900*750", material: "ЛДСП" },
  configuration: {
    color: "Белый платинум (W980)",
    customSize: "2400 × 1200 × 760 мм",
    note: "левый <угол>",
    priceToConfirm: true,
  },
};

test("the shop sees the colour, own size and comment in Telegram", () => {
  assert.equal(
    describeOrderItem(orderItem),
    "1600 × 900 × 750, ЛДСП, Белый платинум (W980), own size: 2400 × 1200 × 760 мм, note: левый <угол>, price to be confirmed"
  );
  const order = {
    orderId: "ORD-1",
    customerName: "Ali",
    customerPhone: "+998901234567",
    amount: 4_500_000,
    currency: "UZS",
    paymentMethod: "manual",
    items: [orderItem],
  };
  for (const text of [
    telegramService.formatOrderMessage(order),
    telegramService.formatOrderDetailMessage({ ...order, orderNumber: "ORD-1", grandTotal: 1, createdAt: new Date() }),
  ]) {
    assert.ok(text.includes("Белый платинум (W980)"), text);
    assert.ok(text.includes("2400 × 1200 × 760"), text);
    assert.ok(text.includes("левый &lt;угол&gt;"), text);
  }
});

test("a production server does not start without a secret of its own", () => {
  assert.match(jwtSecretProblem(undefined), /обязателен/);
  assert.match(jwtSecretProblem(""), /обязателен/);
  assert.equal(jwtSecretProblem("0f".repeat(32)), null);
});
