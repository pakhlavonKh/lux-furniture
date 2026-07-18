// backend/src/scripts/seed-products-script.js

import mongoose from "mongoose";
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

// Transform catalogData format to MongoDB schema format
function transformProduct(catalogProduct) {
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

  // Determine pricing - fallback to 0 if not present
  const basePrice = catalogProduct.basePrice || 0;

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
    ikpu: catalogProduct.ikpuCode || "507144100000003", // fallback default IKPU
    packageNumber: catalogProduct.packageCode || "PKG-DEFAULT", // fallback default Package Code
    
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

    // Clear existing products
    console.log("\nClearing existing products...");
    const deleteResult = await Product.deleteMany({});
    console.log(`✓ Deleted ${deleteResult.deletedCount} existing products`);

    console.log(`\nTransforming and seeding ${productsData.length} products...`);

    // Transform all products to match MongoDB schema
    const transformedProducts = productsData.map(transformProduct);

    // Insert products
    try {
      const result = await Product.insertMany(transformedProducts, { ordered: false });
      console.log(`✓ Successfully created ${result.length} products`);
    } catch (insertError) {
      console.log(`✓ Partial insert - ${insertError.result?.nInserted || 0} products created`);
      if (insertError.writeErrors && insertError.writeErrors.length > 0) {
        console.log(`⚠ ${insertError.writeErrors.length} products failed validation`);
        // Log first few validation errors for debugging
        console.log("First 3 validation errors:");
        insertError.writeErrors.slice(0, 3).forEach((err, idx) => {
          console.log(`  [Error ${idx + 1}] Index ${err.index} (slug: ${transformedProducts[err.index]?.slug}):`, err.errmsg || err.message);
        });
      }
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
