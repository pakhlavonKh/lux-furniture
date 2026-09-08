/**
 * Phase-4 DB checks against test MongoDB (SEED_ENV=test → .env.test).
 *
 * Usage:
 *   SEED_ENV=test node backend/src/scripts/verify_seed_db.mjs
 *   SEED_ENV=test node backend/src/scripts/verify_seed_db.mjs --save-ids ids.json
 *   SEED_ENV=test node backend/src/scripts/verify_seed_db.mjs --compare-ids ids.json
 */
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import mongoose from "mongoose";

process.env.SEED_ENV = process.env.SEED_ENV || "test";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load config AFTER SEED_ENV is set
const { config } = await import("../config/config.js");
const Product = (await import("../models/product.model.js")).default;

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let i = 0;
  let q = false;
  text = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  while (i < text.length) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        q = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      q = true;
      i++;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      i++;
      continue;
    }
    if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

// Expected seedable count from catalog (same rules as validator)
const catalogPath = join(__dirname, "../../../src/data/catalogData.ts");
const fileContent = readFileSync(catalogPath, "utf-8");
const m = fileContent.match(/const products:\s*CatalogProduct\[\]\s*=\s*\[([\s\S]*?)\];/);
if (!m) throw new Error("catalog parse failed");
const productsData = new Function(`return [${m[1]}]`)();
const seedable = productsData.filter(
  (p) =>
    p.sku &&
    p.ikpuCode &&
    /^\d{15,17}$/.test(p.ikpuCode) &&
    p.basePrice != null &&
    p.basePrice > 0
);

const csvRows = parseCSV(readFileSync(join(__dirname, "../data/sku_catalog.csv"), "utf-8"));
const header = csvRows[0];
const skuCol = header.indexOf("sku_proposed_unique");
const catalogSkus = new Set(csvRows.slice(1).map((r) => r[skuCol]).filter(Boolean));

const saveIdsPath = (() => {
  const i = process.argv.indexOf("--save-ids");
  return i >= 0 ? process.argv[i + 1] : null;
})();
const compareIdsPath = (() => {
  const i = process.argv.indexOf("--compare-ids");
  return i >= 0 ? process.argv[i + 1] : null;
})();

const masked = config.MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, (_, u) => `//${u}:***@`);
console.log("DB:", masked);
console.log("Expected seedable (sku+ikpu+price):", seedable.length);

await mongoose.connect(config.MONGO_URI, {
  retryWrites: true,
  w: "majority",
  ...(process.env.NODE_ENV !== "production"
    ? { tlsAllowInvalidCertificates: true }
    : {}),
});

const count = await Product.countDocuments({});
console.log("countDocuments:", count);

const okCount = count === seedable.length;
console.log(okCount ? "✓ count matches seedable" : `✗ count mismatch: db=${count} expected=${seedable.length}`);

const skus = await Product.distinct("variants.sku");
const badDefault = skus.filter((s) => String(s).includes("-default"));
const badUndef = skus.filter((s) => String(s) === "undefined" || String(s).includes("undefined"));
const unique = skus.length === new Set(skus).size;
console.log("distinct variants.sku:", skus.length, unique ? "(all unique)" : "(DUPLICATES!)");
console.log(
  badDefault.length === 0 && badUndef.length === 0
    ? "✓ no -default / undefined SKUs"
    : `✗ bad SKUs: -default=${badDefault.length} undefined=${badUndef.length}`
);
if (badDefault.length) console.log("  -default samples:", badDefault.slice(0, 5));
if (badUndef.length) console.log("  undefined samples:", badUndef.slice(0, 5));

const sample = await Product.find({}).sort({ slug: 1 }).limit(5).lean();
console.log("\n=== Sample (up to 5) ===");
if (sample.length === 0) {
  console.log("(empty — no seedable products; see PRICING_TODO.md)");
} else {
  for (const p of sample) {
    const vSkus = (p.variants || []).map((v) => v.sku);
    const skuOk = vSkus.every(
      (s) =>
        catalogSkus.has(s) ||
        [...catalogSkus].some((c) => String(s).startsWith(c + "-V"))
    );
    const slugOk = p.slug === p.slug.toLowerCase();
    console.log({
      slug: p.slug,
      slugLowercase: slugOk,
      ikpu: p.ikpu,
      basePrice: p.basePrice,
      images: (p.images || []).length,
      variantSkus: vSkus,
      skuInCatalogOrDerived: skuOk,
    });
  }
}

const ids = (await Product.find({}, { _id: 1, slug: 1 }).lean()).map((d) => ({
  _id: String(d._id),
  slug: d.slug,
}));

if (saveIdsPath) {
  writeFileSync(saveIdsPath, JSON.stringify(ids, null, 2));
  console.log(`\n✓ saved ${ids.length} ids → ${saveIdsPath}`);
}

if (compareIdsPath) {
  const before = JSON.parse(readFileSync(compareIdsPath, "utf8"));
  const beforeMap = new Map(before.map((x) => [x.slug, x._id]));
  const afterMap = new Map(ids.map((x) => [x.slug, x._id]));
  let changed = 0;
  let missing = 0;
  let added = 0;
  for (const [slug, id] of beforeMap) {
    if (!afterMap.has(slug)) missing++;
    else if (afterMap.get(slug) !== id) changed++;
  }
  for (const slug of afterMap.keys()) {
    if (!beforeMap.has(slug)) added++;
  }
  console.log("\n=== Upsert _id stability ===");
  console.log({ before: before.length, after: ids.length, changed, missing, added });
  if (changed === 0 && missing === 0 && added === 0) {
    console.log("✓ all _ids preserved");
  } else {
    console.log("✗ _id set changed");
    process.exitCode = 1;
  }
}

if (!okCount || badDefault.length || badUndef.length || !unique) {
  process.exitCode = 1;
}

await mongoose.disconnect();
console.log("\nDone.");
