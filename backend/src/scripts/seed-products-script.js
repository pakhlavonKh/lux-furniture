// backend/src/scripts/seed-products-script.js

import mongoose from "mongoose";
import { execSync } from "child_process";
import { connectDB } from "../config/mongodb_connection.js";
import Product from "../models/product.model.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load locale files for product translations
const localesPath = join(__dirname, "../../../src/locales");
let locales = {};
try {
  locales.en = JSON.parse(readFileSync(join(localesPath, "en.json"), "utf-8"));
  locales.ru = JSON.parse(readFileSync(join(localesPath, "ru.json"), "utf-8"));
  locales.uz = JSON.parse(readFileSync(join(localesPath, "uz.json"), "utf-8"));
  console.log("✓ Locale files loaded for product translations");
} catch (err) {
  console.warn("⚠ Could not load locale files:", err.message);
  locales = { en: {}, ru: {}, uz: {} };
}

// Read and parse products dynamically from catalogData.ts
const catalogDataPath = join(__dirname, "../../../src/data/catalogData.ts");
let productsData = [];

try {
  const fileContent = readFileSync(catalogDataPath, "utf-8");

  // Extract products array using the regex matching the catalogData.ts format
  const productsMatch = fileContent.match(/const products:\s*CatalogProduct\[\]\s*=\s*\[([\s\S]*?)\];/);
  if (!productsMatch) {
    throw new Error("Could not find or match products array declaration in catalogData.ts");
  }

  const arrayText = "[" + productsMatch[1] + "]";

  // Evaluate the products array string into javascript array
  productsData = new Function(`return ${arrayText}`)();
  console.log(`✓ Successfully parsed ${productsData.length} products dynamically from catalogData.ts`);
} catch (err) {
  console.error("❌ Failed to parse catalogData.ts:", err.message);
  process.exit(1);
}

// Run validator before any DB work — fail fast if catalog is invalid
try {
  execSync("node " + join(__dirname, "validate_seeds.mjs"), { stdio: "inherit" });
} catch {
  process.exit(1);
}

// Helper to extract translated name/description from locale using key path
function getTranslation(key, locale, fallback = "") {
  if (!key) return fallback;
  const keyPath = key.split(".");
  let value = locales[locale];
  for (const k of keyPath) {
    if (value && typeof value === "object") {
      value = value[k];
    } else {
      return fallback;
    }
  }
  return value && typeof value === "string" ? value : fallback;
}

let skippedCount = 0;
const skipReasons = { missingIkpu: 0, invalidPrice: 0 };
const skipSamples = [];

// Transform catalogData format to MongoDB schema format.
// Returns null when product must be skipped (missing IKPU or invalid price).
function transformProduct(catalogProduct) {
  if (!catalogProduct.ikpuCode) {
    skipReasons.missingIkpu++;
    skippedCount++;
    if (skipSamples.length < 5) {
      skipSamples.push(`missing ikpuCode id=${catalogProduct.id} (${catalogProduct.slug})`);
    }
    return null;
  }

  const basePrice = catalogProduct.basePrice;
  if (basePrice == null || basePrice <= 0) {
    skipReasons.invalidPrice++;
    skippedCount++;
    if (skipSamples.length < 5) {
      skipSamples.push(
        `invalid basePrice=${basePrice} id=${catalogProduct.id} (${catalogProduct.slug})`
      );
    }
    return null;
  }

  // Ensure we have a default primary image if none exists to satisfy Mongoose length > 0 validation
  let mappedImages = [];
  if (catalogProduct.images && catalogProduct.images.length > 0) {
    mappedImages = catalogProduct.images.map((imageName, idx) => ({
      url: `/uploads/${imageName}.webp`, // default to webp extension
      public_id: `lux-furniture/${catalogProduct.slug}-${idx}`,
      isPrimary: idx === 0,
      alt: imageName,
    }));
  } else {
    // Fallback placeholder image name to pass validation
    mappedImages = [{
      url: `/uploads/placeholder.webp`,
      public_id: `lux-furniture/${catalogProduct.slug}-placeholder`,
      isPrimary: true,
      alt: catalogProduct.slug,
    }];
  }

  // Build variants - at least one variant is required by schema validation
  let mappedVariants = [];
  if (catalogProduct.variants && catalogProduct.variants.length > 0) {
    mappedVariants = catalogProduct.variants.map(v => ({
      sku: v.sku || `${catalogProduct.slug}-${v.id}`,
      color: v.color,
      size: v.size,
      material: v.material,
      price: v.price || basePrice,
      stock: 10, // default stock
      isActive: true,
    }));
  } else {
    // If no variants exist, create a default one to satisfy product schema validation
    mappedVariants = [{
      sku: catalogProduct.sku || `${catalogProduct.slug}-default`,
      color: catalogProduct.color,
      size: catalogProduct.size,
      material: catalogProduct.material,
      price: basePrice,
      stock: 10,
      isActive: true,
    }];
  }

  return {
    name: {
      en: getTranslation(catalogProduct.nameKey, "en", `Product ${catalogProduct.id}`),
      ru: getTranslation(catalogProduct.nameKey, "ru", `Product ${catalogProduct.id}`),
      uz: getTranslation(catalogProduct.nameKey, "uz", `Product ${catalogProduct.id}`),
    },
    slug: catalogProduct.slug.toLowerCase(),
    description: {
      en: getTranslation(catalogProduct.descriptionKey, "en", ""),
      ru: getTranslation(catalogProduct.descriptionKey, "ru", ""),
      uz: getTranslation(catalogProduct.descriptionKey, "uz", ""),
    },
    shortDescription: {
      en: getTranslation(catalogProduct.shortDescriptionKey, "en", ""),
      ru: getTranslation(catalogProduct.shortDescriptionKey, "ru", ""),
      uz: getTranslation(catalogProduct.shortDescriptionKey, "uz", ""),
    },
    category: catalogProduct.categoryId,
    subcategory: catalogProduct.subcategoryId || "",
    collections: catalogProduct.collectionIds || [],

    // Requirements for Uzbekistan E-commerce integration
    ikpu: catalogProduct.ikpuCode,
    packageNumber: catalogProduct.packageCode || "PKG-DEFAULT",

    basePrice: basePrice,
    vatPercent: catalogProduct.vatPercent !== undefined ? catalogProduct.vatPercent : 12,
    isActive: true,
    isFeatured: false,
    images: mappedImages,
    variants: mappedVariants,
  };
}

async function seedProducts() {
  try {
    console.log("Connecting to MongoDB...");
    await connectDB();
    console.log("✓ MongoDB connected successfully");

    const reset = process.argv.includes("--reset");

    console.log(`\nTransforming ${productsData.length} products...`);
    skippedCount = 0;
    skipReasons.missingIkpu = 0;
    skipReasons.invalidPrice = 0;
    skipSamples.length = 0;
    const transformedProducts = productsData.map(transformProduct).filter(Boolean);

    if (skippedCount > 0) {
      console.log(
        `⚠ Skipped ${skippedCount} product(s): missingIkpu=${skipReasons.missingIkpu}, invalidPrice=${skipReasons.invalidPrice}`
      );
      if (skipSamples.length) {
        console.log("  samples:", skipSamples.join("; "));
      }
      console.log("  (fill ikpuCode/basePrice in catalogData.ts — see PRICING_TODO.md)");
    }
    console.log(`✓ ${transformedProducts.length} product(s) ready to seed`);

    if (reset) {
      // Destructive reset: wipe and re-insert (new _ids — breaks discounts/carts)
      console.log("\n--reset: clearing existing products...");
      const deleteResult = await Product.deleteMany({});
      console.log(`✓ Deleted ${deleteResult.deletedCount} existing products`);

      try {
        const result = await Product.insertMany(transformedProducts, { ordered: false });
        console.log(`✓ Successfully created ${result.length} products`);
      } catch (insertError) {
        console.log(`✓ Partial insert - ${insertError.result?.nInserted || 0} products created`);
        if (insertError.writeErrors && insertError.writeErrors.length > 0) {
          console.log(`⚠ ${insertError.writeErrors.length} products failed validation`);
          console.log("First 3 validation errors:");
          insertError.writeErrors.slice(0, 3).forEach((err, idx) => {
            console.log(
              `  [Error ${idx + 1}] Index ${err.index} (slug: ${transformedProducts[err.index]?.slug}):`,
              err.errmsg || err.message
            );
          });
        }
      }
    } else {
      // Default UPSERT by slug — preserves _id for discounts and carts
      console.log("\nUPSERT mode (pass --reset to wipe and re-insert)...");
      const ops = transformedProducts.map((doc) => ({
        updateOne: {
          filter: { slug: doc.slug },
          update: { $set: doc },
          upsert: true,
        },
      }));
      const result = await Product.bulkWrite(ops, { ordered: false });
      console.log(
        `✓ Upserted: matched=${result.matchedCount}, modified=${result.modifiedCount}, upserted=${result.upsertedCount}`
      );
    }

    // Close connection
    await mongoose.connection.close();
    console.log("✓ MongoDB connection closed");
  } catch (error) {
    console.error("\n✗ Seeding failed:", error.message);
    process.exit(1);
  }
}

seedProducts();
