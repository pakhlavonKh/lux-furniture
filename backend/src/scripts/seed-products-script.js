// backend/src/scripts/seed-products-script.js
//
// Loads the catalog (src/data/catalogData.ts + src/locales) into MongoDB.
//
//   node src/scripts/seed-products-script.js           insert missing products/collections only (safe to re-run)
//   node src/scripts/seed-products-script.js --sync    also refresh catalog-owned fields of existing products
//   node src/scripts/seed-products-script.js --reset   wipe products and insert again (new _ids: breaks discounts/carts)
//
// Ownership rules (so re-running never destroys work done in the admin panel):
//   catalog owns:  name, descriptions, category, subcategory, collections, catalogOrder, variant list (by SKU)
//   admin owns:    prices, IKPU, package number, stock, isActive, isFeatured, images uploaded in the admin
// With --sync a catalog price/IKPU is applied only where the database value is still empty.
//
// Products without a price are imported with basePrice 0: the storefront shows them as
// "price on request" and checkout refuses to sell them (see PRICING_TODO.md).

import mongoose from "mongoose";
import { execSync } from "child_process";
import { readFileSync, readdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, extname, basename } from "path";
import { connectDB } from "../config/mongodb_connection.js";
import Product from "../models/product.model.js";
import Collection from "../models/collection.model.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "../../..");

const args = new Set(process.argv.slice(2));
const RESET = args.has("--reset");
const SYNC = args.has("--sync");

/* ---------- source data ---------- */

const locales = Object.fromEntries(
  ["en", "ru", "uz"].map((lang) => [
    lang,
    JSON.parse(readFileSync(join(repoRoot, "src/locales", `${lang}.json`), "utf-8")),
  ])
);

function extractArray(file, name, type) {
  // Same parsing approach as validate_seeds.mjs, so the validator checks exactly what is seeded.
  const source = readFileSync(join(repoRoot, "src/data", file), "utf-8");
  const match = source.match(
    new RegExp(`const ${name}:\\s*${type}\\[\\]\\s*=\\s*\\[([\\s\\S]*?)\\];`)
  );
  if (!match) throw new Error(`Could not find "${name}" array in ${file}`);
  return new Function(`return [${match[1]}]`)();
}

const productsData = extractArray("catalogData.ts", "products", "CatalogProduct");
const collectionsData = extractArray("catalogStructure.ts", "collections", "CatalogCollection");
console.log(`✓ Parsed ${productsData.length} products, ${collectionsData.length} collections`);

// Fail fast if the catalog is inconsistent (duplicate slugs/SKUs, unknown subcategories...).
try {
  execSync("node " + join(__dirname, "validate_seeds.mjs"), { stdio: "inherit" });
} catch {
  process.exit(1);
}

/* ---------- helpers ---------- */

function translate(key, lang) {
  if (!key) return "";
  const value = key.split(".").reduce((node, part) => (node && typeof node === "object" ? node[part] : undefined), locales[lang]);
  return typeof value === "string" ? value : "";
}

function localized(key, fallback = "") {
  const ru = translate(key, "ru") || fallback;
  return {
    ru,
    en: translate(key, "en") || ru,
    uz: translate(key, "uz") || ru,
  };
}

// Image names in catalogData are basenames of files in src/assets; copy-assets.js
// puts the same files into backend/uploads, which the API serves at /uploads.
const assetExtensions = new Map();
(function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) scan(full);
    else if (/\.(webp|png|jpe?g)$/i.test(entry.name)) {
      const ext = extname(entry.name);
      const name = basename(entry.name, ext).toLowerCase();
      // Prefer webp when several formats exist.
      if (!assetExtensions.has(name) || ext.toLowerCase() === ".webp") assetExtensions.set(name, entry.name);
    }
  }
})(join(repoRoot, "src/assets"));

function mapImages(product) {
  return (product.images || [])
    .map((name) => assetExtensions.get(String(name).toLowerCase()))
    .filter(Boolean)
    .map((file, idx) => ({
      url: `/uploads/${file}`,
      public_id: `catalog/${product.slug}-${idx}`,
      alt: product.slug,
      isPrimary: idx === 0,
    }));
}

const positivePrice = (value) => (Number(value) > 0 ? Number(value) : 0);

function mapVariants(product) {
  const basePrice = positivePrice(product.basePrice);
  const source =
    product.variants && product.variants.length > 0
      ? product.variants
      : [{ id: "default", sku: product.sku, size: product.size, color: product.color, material: product.material }];

  return source.map((v) => ({
    sku: v.sku || product.sku || `${product.slug.toLowerCase()}-${v.id}`,
    color: v.color,
    size: v.size,
    material: v.material,
    price: positivePrice(v.price) || basePrice,
    stock: 0,
    isActive: true,
  }));
}

function catalogFields(product) {
  return {
    name: localized(product.nameKey, `Product ${product.id}`),
    description: localized(product.descriptionKey),
    shortDescription: localized(product.shortDescriptionKey),
    category: product.categoryId,
    subcategory: product.subcategoryId || "",
    collections: product.collectionIds || [],
    catalogOrder: Number(product.id) || 100000,
  };
}

function newDocument(product) {
  return {
    ...catalogFields(product),
    slug: product.slug.toLowerCase(),
    ikpu: product.ikpuCode || "",
    packageNumber: product.packageCode || "",
    basePrice: positivePrice(product.basePrice),
    vatPercent: product.vatPercent ?? 12,
    // A furniture factory makes most items to order; stock tracking is opt-in per product.
    availability: "made_to_order",
    isActive: true,
    isFeatured: false,
    images: mapImages(product),
    variants: mapVariants(product),
    totalStock: 0,
  };
}

/** Adds catalog variants that are missing in the DB, keeps existing ones (prices/stock) intact. */
function mergeVariants(existing, fromCatalog) {
  const bySku = new Map((existing || []).map((v) => [v.sku, v]));
  const merged = [...(existing || [])];
  for (const v of fromCatalog) {
    const current = bySku.get(v.sku);
    if (!current) {
      merged.push(v);
    } else {
      if (!(current.price > 0) && v.price > 0) current.price = v.price;
      current.size = v.size;
      current.material = v.material;
      current.color = v.color;
    }
  }
  return merged;
}

/* ---------- seeding ---------- */

async function seedCollections() {
  const ops = collectionsData.map((c) => ({
    updateOne: {
      filter: { name: c.id.toLowerCase() },
      update: {
        $setOnInsert: {
          name: c.id.toLowerCase(),
          displayName: translate(c.nameKey, "ru") || c.id.toUpperCase(),
          description: translate(c.descriptionKey, "ru"),
          order: c.displayOrder ?? 0,
          isActive: true,
        },
      },
      upsert: true,
    },
  }));
  const result = await Collection.bulkWrite(ops, { ordered: false });
  console.log(`✓ Collections: inserted ${result.upsertedCount}, already present ${result.matchedCount}`);
}

async function seedProducts() {
  if (RESET) {
    console.log("\n--reset: deleting all products (discounts/carts that reference old _ids will break)");
    const { deletedCount } = await Product.deleteMany({});
    console.log(`✓ Deleted ${deletedCount} products`);
  }

  const existing = new Map(
    (await Product.find({ slug: { $in: productsData.map((p) => p.slug.toLowerCase()) } }).lean()).map((p) => [p.slug, p])
  );

  const ops = [];
  let inserted = 0;
  let synced = 0;

  for (const product of productsData) {
    const slug = product.slug.toLowerCase();
    const current = existing.get(slug);

    if (!current) {
      ops.push({ insertOne: { document: newDocument(product) } });
      inserted++;
      continue;
    }

    if (!SYNC) continue;

    const update = { ...catalogFields(product) };
    const variants = mergeVariants(current.variants, mapVariants(product));
    update.variants = variants;
    update.totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    if (!(current.basePrice > 0) && positivePrice(product.basePrice) > 0) update.basePrice = positivePrice(product.basePrice);
    if (!current.ikpu && product.ikpuCode) update.ikpu = product.ikpuCode;
    if (!current.packageNumber && product.packageCode) update.packageNumber = product.packageCode;
    if ((!current.images || current.images.length === 0) && mapImages(product).length > 0) update.images = mapImages(product);

    ops.push({ updateOne: { filter: { _id: current._id }, update: { $set: update } } });
    synced++;
  }

  if (ops.length > 0) {
    await Product.bulkWrite(ops, { ordered: false });
  }

  const priced = productsData.filter((p) => positivePrice(p.basePrice) > 0).length;
  console.log(`✓ Products: inserted ${inserted}, synced ${synced}, untouched ${productsData.length - inserted - synced}`);
  console.log(`  with price in catalog: ${priced}/${productsData.length} (others show "price on request")`);
}

try {
  await connectDB();
  await seedCollections();
  await seedProducts();
  console.log("\nDone.");
} catch (error) {
  console.error("\n✗ Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
