// Run: npm test (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLead, submitLead } from "../src/services/lead.service.js";
import { normalizeContactPhone } from "../src/utils/phone.js";

const form = (overrides = {}) => ({
  name: "Ali",
  phone: "+998 90 123-45-67",
  subject: "product-inquiry",
  message: "Нужны 40 столов",
  ...overrides,
});

test("a request needs a phone the shop can call back", () => {
  assert.equal(normalizeContactPhone("90 123 45 67"), "+998901234567");
  assert.equal(normalizeContactPhone("+7 900 123 45 67"), "+79001234567");
  for (const wrong of ["000000000", "012345678", "12345", "+998 90 123", "9001234567890", "abc", "", null]) {
    assert.equal(normalizeContactPhone(wrong), null, String(wrong));
  }
  assert.throws(() => normalizeLead(form({ phone: "000000000" })), { code: "PHONE_INVALID" });
});

test("e-mail is optional but must be real when given", () => {
  assert.equal(normalizeLead(form()).email, null);
  assert.equal(normalizeLead(form({ email: "no-email@manaku.uz" })).email, null);
  assert.equal(normalizeLead(form({ email: " A@B.uz " })).email, "a@b.uz");
  assert.throws(() => normalizeLead(form({ email: "nope" })), { code: "EMAIL_INVALID" });
  assert.throws(() => normalizeLead(form({ message: "  " })), { code: "MESSAGE_REQUIRED" });
  assert.equal(normalizeLead(form({ subject: "<b>" })).subject, "other");
});

const deps = ({ saves = true, telegram = true } = {}) => {
  const calls = { marked: [] };
  return {
    calls,
    save: async () => {
      if (!saves) throw new Error("database is down");
      return { id: "lead-1" };
    },
    // The service returns null when the bot is not configured or Telegram did not answer.
    notify: async () => (telegram ? { ok: true } : null),
    markNotified: async (id) => calls.marked.push(id),
  };
};

test("a request survives a silent Telegram and is marked when delivered", async () => {
  const offline = deps({ telegram: false });
  assert.deepEqual(await submitLead(normalizeLead(form()), offline), { id: "lead-1", delivered: false });
  assert.deepEqual(offline.calls.marked, []);

  const online = deps();
  assert.equal((await submitLead(normalizeLead(form()), online)).delivered, true);
  assert.deepEqual(online.calls.marked, ["lead-1"]);
});

test("the customer is never told 'sent' when the request went nowhere", async () => {
  await assert.rejects(submitLead(normalizeLead(form()), deps({ saves: false, telegram: false })), {
    code: "LEAD_NOT_ACCEPTED",
    status_code: 503,
  });
  // The database is down, but the shop has the message in Telegram: that counts.
  assert.equal((await submitLead(normalizeLead(form()), deps({ saves: false }))).delivered, true);
});
