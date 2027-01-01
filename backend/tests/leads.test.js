// Run: npm test (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeFileName } from "../src/middleware/lead_files.js";
import { normalizeItems, normalizeLead, submitLead } from "../src/services/lead.service.js";
import telegramService from "../src/services/telegram_service.js";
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

test("a calculation is a request without a message", () => {
  const items = [
    { name: " Шкаф  ALTO ", sku: "OFF-1", size: "800 × 456 × 1968 мм", color: "Венге", quantity: "4", slug: "shkaf-alto-42", price: 1 },
    { name: "", quantity: 1 },
    { name: "Стол", quantity: -3, slug: "../../etc" },
    "junk",
  ];
  const lead = normalizeLead(form({ message: "", items }));
  assert.equal(lead.message, "");
  assert.deepEqual(lead.items[0], {
    name: "Шкаф ALTO",
    sku: "OFF-1",
    size: "800 × 456 × 1968 мм",
    material: "",
    color: "Венге",
    note: "",
    quantity: 4,
    slug: "shkaf-alto-42",
  });
  assert.equal(lead.items.length, 2);
  assert.equal(lead.items[1].quantity, 1);
  assert.equal("slug" in lead.items[1], false);
  assert.equal(normalizeItems(Array(500).fill({ name: "Стол" })).length, 60);

  // Nothing to answer: no message, no models, no file.
  assert.throws(() => normalizeLead(form({ message: "", items: [] })), { code: "MESSAGE_REQUIRED" });
  assert.equal(normalizeLead(form({ message: "" }), { hasFiles: true }).message, "");
});

test("a long calculation still fits into one Telegram message", () => {
  const items = Array.from({ length: 60 }, (_, i) => ({ name: `Шкаф <${i}> ${"ALTO ".repeat(20)}`, size: "800", quantity: 2 }));
  const text = telegramService.formatContactMessage({ ...form(), items });
  assert.ok(text.length <= 4096, String(text.length));
  assert.ok(text.includes("&lt;0&gt;"));
  assert.match(text, /and \d+ more, see the admin panel/);
});

test("file names are readable and harmless", () => {
  const latin1 = Buffer.from("План офиса.PDF", "utf8").toString("latin1");
  assert.deepEqual(safeFileName(latin1), { name: "План офиса.PDF", extension: ".pdf" });
  assert.equal(safeFileName("..\\..\\etc/pass<wd>.exe").name, "passwd.exe");
  assert.equal(safeFileName(`${"a".repeat(300)}.png`).name.length <= 120, true);
});

test("a request with a file is saved even when the disk refuses the file", async () => {
  const saved = [];
  const files = [{ id: "1.pdf", name: "plan.pdf", size: 3, buffer: Buffer.from("pdf") }];
  const base = { ...deps(), save: async (lead) => (saved.push(lead), { id: "lead-1" }) };

  await submitLead(normalizeLead(form()), { ...base, storeFiles: async (list) => list.map(({ id, name, size }) => ({ id, name, size })) }, files);
  assert.deepEqual(saved[0].files, [{ id: "1.pdf", name: "plan.pdf", size: 3 }]);

  const result = await submitLead(
    normalizeLead(form()),
    { ...base, storeFiles: async () => { throw new Error("no space"); } },
    files
  );
  assert.equal(result.delivered, true);
  assert.equal("files" in saved[1], false);
  // The manager sees in the request that there was a file.
  assert.match(saved[1].message, /не сохранились.*plan\.pdf$/);
});
