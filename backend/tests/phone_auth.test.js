// Run: npm test (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isEmailLike, normalizeUzPhone, phoneLookupKeys } from "../src/utils/phone.js";
import { buildDeliveryAddress, resolveContact } from "../src/services/checkout.service.js";
import {
  createOrderClaimToken,
  readOrderClaimToken,
} from "../src/services/order_claim.service.js";

test("normalizeUzPhone accepts the shapes people type", () => {
  for (const input of [
    "901234567",
    "90 123 45 67",
    "+998 90 123-45-67",
    "998901234567",
    "+998 (90) 123 45 67",
  ]) {
    assert.equal(normalizeUzPhone(input), "+998901234567", input);
  }
});

test("normalizeUzPhone rejects incomplete or foreign numbers", () => {
  for (const input of ["", null, undefined, "90123456", "9012345678", "+7 900 123 45 67", "012345678", "abc"]) {
    assert.equal(normalizeUzPhone(input), null, String(input));
  }
});

test("phoneLookupKeys covers profiles saved with and without the country code", () => {
  assert.deepEqual(phoneLookupKeys("+998901234567"), ["998901234567", "901234567"]);
  assert.deepEqual(phoneLookupKeys(""), []);
});

test("isEmailLike tells e-mail logins from phone logins", () => {
  assert.equal(isEmailLike("admin@manaku.uz"), true);
  assert.equal(isEmailLike("+998 90 123 45 67"), false);
});

test("resolveContact: a guest needs a name and a valid phone", () => {
  assert.deepEqual(resolveContact(null, { name: "  Ali   Valiev ", phone: "90 123 45 67" }), {
    name: "Ali Valiev",
    phone: "+998901234567",
    address: "",
  });
  assert.throws(() => resolveContact(null, { phone: "901234567" }), { code: "NAME_REQUIRED" });
  assert.throws(() => resolveContact(null, { name: "Ali" }), { code: "MISSING_PHONE" });
  assert.throws(() => resolveContact(null, { name: "Ali", phone: "12345" }), { code: "PHONE_INVALID" });
});

test("resolveContact: a signed-in customer falls back to the profile", () => {
  const user = { name: "Dilnoza", phone: "+998935551122", address: "Tashkent, Chilonzor 5" };
  assert.deepEqual(resolveContact(user, {}), {
    name: "Dilnoza",
    phone: "+998935551122",
    address: "Tashkent, Chilonzor 5",
  });
  // What was typed in the form wins over the profile.
  assert.deepEqual(resolveContact(user, { phone: "90 000 00 01", address: "" }), {
    name: "Dilnoza",
    phone: "+998900000001",
    address: "",
  });
});

test("an order without an address still has a delivery block", () => {
  const block = buildDeliveryAddress({ name: "Ali", phone: "+998901234567", address: "" }, "call after 18:00");
  assert.equal(block.fullName, "Ali");
  assert.equal(block.phone, "+998901234567");
  assert.equal(block.address, "call after 18:00");
});

test("order claim tokens round-trip and reject tampering", () => {
  const token = createOrderClaimToken("order-123");
  assert.equal(readOrderClaimToken(token), "order-123");
  assert.equal(readOrderClaimToken(token.slice(0, -2) + "xx"), null);
  assert.equal(readOrderClaimToken("not-a-token"), null);
  assert.equal(readOrderClaimToken(undefined), null);
});
