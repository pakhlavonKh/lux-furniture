import { test } from "node:test";
import assert from "node:assert/strict";
import telegramService from "../src/services/telegram_service.js";

test("formatContactMessage escapes HTML characters", () => {
  const msg = telegramService.formatContactMessage({
    name: "Ali <script>",
    email: "a@b.com",
    phone: "+998901234567",
    subject: "Desk & Chair",
    message: "Price < 1000?",
  });
  assert.ok(msg.includes("Ali &lt;script&gt;"));
  assert.ok(msg.includes("Desk &amp; Chair"));
  assert.ok(msg.includes("Price &lt; 1000?"));
});

test("formatUsersMessage omits empty Email for phone-only users", () => {
  const msg = telegramService.formatUsersMessage({
    users: [{ name: "Sardor", email: null, phone: "+998901112233", role: "user", is_admin: false, createdAt: new Date().toISOString() }],
    page: 1,
    totalPages: 1,
    totalUsers: 1,
  });
  assert.ok(!msg.includes("Email:"));
  assert.ok(msg.includes("Phone: +998901112233"));
});

test("formatOrdersMessage shows guest contact when user is null", () => {
  const msg = telegramService.formatOrdersMessage({
    orders: [
      {
        orderNumber: "ORD-261218-ABC123",
        user: null,
        deliveryAddress: { fullName: "Dilshod", phone: "+998909998877" },
        grandTotal: 1_500_000,
        currency: "UZS",
        paymentStatus: "pending",
        orderStatus: "created",
        createdAt: new Date().toISOString(),
      },
    ],
    page: 1,
    totalPages: 1,
    totalOrders: 1,
  });
  assert.ok(msg.includes("Dilshod (guest)"));
  assert.ok(!msg.includes("Unknown customer"));
});

test("buildOrderActionKeyboard generates status action buttons", () => {
  const kb = telegramService.buildOrderActionKeyboard("ord-1", "created", "pending");
  const callbacks = kb.inline_keyboard.flat().map((b) => b.callback_data);
  assert.ok(callbacks.includes("lf:ostatus:ord-1:confirmed"));
  assert.ok(callbacks.includes("lf:pstatus:ord-1:paid"));
  assert.ok(callbacks.includes("lf:ostatus:ord-1:cancelled"));
});
