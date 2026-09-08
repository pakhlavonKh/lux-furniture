// backend/src/scripts/seed.js
import path from "path";
import { fileURLToPath } from "url";
import { readFileSync, existsSync } from "fs";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

import prisma, { connectDB, disconnectDB, withMongoId } from "../config/prisma.js";
import User from "../models/user_model.js";
import Product from "../models/product.model.js";
import Collection from "../models/collection.model.js";
import News from "../models/news.model.js";
import Discount from "../models/discount.model.js";
import { productsData } from "../data/seed-products.js";

// Load locale files for translations
const locales = { en: {}, ru: {}, uz: {} };
const possibleLocalePaths = [
  path.resolve(__dirname, "../../../src/locales"),
  path.resolve(__dirname, "../../src/locales"),
  path.resolve(__dirname, "../locales"),
];

let localesLoaded = false;
for (const locPath of possibleLocalePaths) {
  if (existsSync(path.join(locPath, "en.json"))) {
    try {
      locales.en = JSON.parse(readFileSync(path.join(locPath, "en.json"), "utf-8"));
      locales.ru = JSON.parse(readFileSync(path.join(locPath, "ru.json"), "utf-8"));
      locales.uz = JSON.parse(readFileSync(path.join(locPath, "uz.json"), "utf-8"));
      console.log(`✓ Loaded locale translations from ${locPath}`);
      localesLoaded = true;
      break;
    } catch (e) {
      console.warn(`Could not parse JSON from ${locPath}:`, e.message);
    }
  }
}

if (!localesLoaded) {
  console.warn("⚠ Locale files not found; fallback strings will be used.");
}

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

function formatProductName(item, locale) {
  const translated = getTranslation(item.nameKey, locale, "");
  if (translated) return translated;
  const slugClean = (item.slug || `Product ${item.id}`).replace(/[-_]/g, " ");
  return slugClean.charAt(0).toUpperCase() + slugClean.slice(1);
}

function transformProduct(p) {
  let mappedImages = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    mappedImages = p.images.map((imageName, idx) => ({
      url: `/uploads/${imageName}.webp`,
      public_id: `lux-furniture/${p.slug}-${idx}`,
      isPrimary: idx === 0,
      alt: typeof imageName === "string" ? imageName : `Image ${idx + 1}`,
    }));
  } else {
    mappedImages = [
      {
        url: `/uploads/placeholder.webp`,
        public_id: `lux-furniture/${p.slug}-placeholder`,
        isPrimary: true,
        alt: p.slug,
      },
    ];
  }

  const basePrice = Number(p.basePrice) || 0;

  let mappedVariants = [];
  if (Array.isArray(p.variants) && p.variants.length > 0) {
    mappedVariants = p.variants.map((v) => ({
      sku: v.sku || `${p.slug}-${v.id}`,
      color: v.color || null,
      size: v.size || null,
      material: v.material || null,
      price: Number(v.price) || basePrice,
      stock: 15,
      isActive: true,
    }));
  } else {
    mappedVariants = [
      {
        sku: p.sku || `${p.slug}-default`,
        color: p.color || null,
        size: p.size || null,
        material: p.material || null,
        price: basePrice,
        stock: 15,
        isActive: true,
      },
    ];
  }

  const nameEn = formatProductName(p, "en");
  const nameRu = formatProductName(p, "ru");
  const nameUz = formatProductName(p, "uz");

  const descEn = getTranslation(p.descriptionKey, "en", nameEn);
  const descRu = getTranslation(p.descriptionKey, "ru", nameRu);
  const descUz = getTranslation(p.descriptionKey, "uz", nameUz);

  const shortEn = getTranslation(p.shortDescriptionKey, "en", nameEn);
  const shortRu = getTranslation(p.shortDescriptionKey, "ru", nameRu);
  const shortUz = getTranslation(p.shortDescriptionKey, "uz", nameUz);

  const totalStock = mappedVariants.reduce((acc, v) => acc + (v.stock || 0), 0);

  return {
    name: {
      en: nameEn,
      ru: nameRu,
      uz: nameUz,
    },
    slug: (p.slug || `product-${p.id}`).toLowerCase().trim(),
    description: {
      en: descEn,
      ru: descRu,
      uz: descUz,
    },
    shortDescription: {
      en: shortEn,
      ru: shortRu,
      uz: shortUz,
    },
    category: p.categoryId || "general",
    subcategory: p.subcategoryId || null,
    collections: Array.isArray(p.collectionIds) ? p.collectionIds : [],
    ikpu: (p.ikpuCode && p.ikpuCode.trim()) || "507144100000003",
    packageNumber: (p.packageCode && p.packageCode.trim()) || "PKG-DEFAULT-001",
    basePrice,
    vatPercent: p.vatPercent !== undefined ? Number(p.vatPercent) : 12,
    totalStock,
    availability: "in_stock",
    images: mappedImages,
    variants: mappedVariants,
    materials: p.material ? { frame: p.material } : null,
    dimensions: p.size ? { size: p.size } : null,
    assemblyAvailable: false,
    assemblyPrice: 0,
    customizable: false,
    isFeatured: false,
    isActive: true,
  };
}

const runSeedFromData = async () => {
  try {
    console.log("\n🌱 Seeding Lux Furniture Database with products from backend/src/data/seed-products.js...\n");

    await connectDB();

    // 1. Clean existing products, discounts, news, collections
    console.log("🧹 Cleaning old seed data...");
    await prisma.product.deleteMany({});
    await prisma.discount.deleteMany({});
    await prisma.news.deleteMany({});
    await prisma.collection.deleteMany({});
    console.log("✓ Cleared existing products, discounts, news, and collections");

    // 2. Ensure Admin User exists
    const adminEmail = process.env.ADMIN_EMAIL || "admin@lux-furniture.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || "admin123456",
        name: "Lux Admin",
        is_admin: true,
        role: "admin",
      });
      console.log(`✅ Admin User ready: ${adminEmail}`);
    }

    // 3. Seed Collections from productsData + standard collections
    const standardCollections = [
      {
        name: "artvision",
        displayName: "Art Vision Collection",
        description: "Modern artistic office and workspace furniture",
        image: { url: "/uploads/Art2_0001.webp", public_id: "col-artvision" },
        order: 1,
        isActive: true,
      },
      {
        name: "alto",
        displayName: "Alto Executive",
        description: "Premium executive furniture crafted with refined materials",
        image: { url: "/uploads/altoCol.png", public_id: "col-alto" },
        order: 2,
        isActive: true,
      },
      {
        name: "genesis",
        displayName: "Genesis Series",
        description: "Adaptive ergonomic furniture designed for modern workflows",
        image: { url: "/uploads/genesisCol.png", public_id: "col-genesis" },
        order: 3,
        isActive: true,
      },
      {
        name: "drive",
        displayName: "Drive Executive Series",
        description: "Dynamic and bold executive series with contemporary styling",
        image: { url: "/uploads/driveCol.png", public_id: "col-drive" },
        order: 4,
        isActive: true,
      },
      {
        name: "metar",
        displayName: "Metar Signature",
        description: "Architectural purity and minimalist Italian design",
        image: { url: "/uploads/metarCol.png", public_id: "col-metar" },
        order: 5,
        isActive: true,
      },
      {
        name: "negoziatore",
        displayName: "Negoziatore Conference & Boardroom",
        description: "Impressive conference tables and meeting room suites",
        image: { url: "/uploads/negoziatoreCol.png", public_id: "col-negoziatore" },
        order: 6,
        isActive: true,
      },
      {
        name: "living-room",
        displayName: "Living Room Collection",
        description: "Luxury sofas, armchairs, and coffee tables",
        image: { url: "/uploads/collection-living.jpg", public_id: "col-living" },
        order: 7,
        isActive: true,
      },
      {
        name: "office",
        displayName: "Office & Workspace",
        description: "Desks, executive suites, and storage solutions",
        image: { url: "/uploads/Art2_0025.webp", public_id: "col-office" },
        order: 8,
        isActive: true,
      },
    ];

    for (const col of standardCollections) {
      await Collection.create(col);
    }
    console.log(`✅ Seeded ${standardCollections.length} Collections`);

    // 4. Transform and Seed Products from seed-products.js
    console.log(`\n📦 Transforming and inserting ${productsData.length} products from backend/src/data/seed-products.js...`);

    const seenSlugs = new Set();
    const createdProductIds = [];
    let successCount = 0;

    for (const rawProduct of productsData) {
      const transformed = transformProduct(rawProduct);

      // Ensure unique slug
      let uniqueSlug = transformed.slug;
      let counter = 1;
      while (seenSlugs.has(uniqueSlug)) {
        uniqueSlug = `${transformed.slug}-${counter}`;
        counter++;
      }
      seenSlugs.add(uniqueSlug);
      transformed.slug = uniqueSlug;

      try {
        const created = await prisma.product.create({
          data: transformed,
        });
        createdProductIds.push(created.id);
        successCount++;
      } catch (err) {
        console.warn(`⚠ Skipped product ${transformed.slug}:`, err.message);
      }
    }

    console.log(`✅ Successfully seeded ${successCount} products into PostgreSQL!`);

    // 5. Seed Discounts
    await Discount.create({
      title: {
        en: "Spring Office Transformation Discount 15%",
        ru: "Весенняя скидка на мебель для офиса 15%",
        uz: "Ofis mebellariga bahoriy 15% chegirma",
      },
      description: {
        en: "Transform your workspace with exclusive discounts on Art Vision and Executive collections.",
        ru: "Обновите рабочее пространство со скидкой на коллекции Art Vision и Executive.",
        uz: "Art Vision va Executive kolleksiyalari bilan ish joyingizni qulay qiling.",
      },
      code: "LUXOFFICE15",
      percentage: 15,
      productIds: createdProductIds.slice(0, 5),
      image: {
        url: "/uploads/Art2_0001.webp",
        public_id: "disc-office-spring",
        alt: "Office Spring Discount",
      },
      isActive: true,
      order: 1,
    });
    console.log("✅ Seeded Active Discount");

    // 6. Seed News
    await News.create({
      title: {
        en: "New Executive Collections Now Available",
        ru: "Новые представительские коллекции уже в продаже",
        uz: "Yangi premium kolleksiyalar sotuvda",
      },
      description: {
        en: "Discover our latest Art Vision, Alto, and Genesis series designed for modern business interiors.",
        ru: "Откройте для себя новейшие серии Art Vision, Alto и Genesis для современного бизнеса.",
        uz: "Biznesingiz uchun Art Vision, Alto va Genesis seriyalarini kashf eting.",
      },
      content: {
        en: "We are proud to introduce comprehensive modular workspace solutions designed to elevate productivity and interior aesthetics.",
        ru: "Мы с гордостью представляем модульные решения для рабочих пространств премиум-класса.",
        uz: "Biz zamonaviy ofislar uchun yangi modulli mebel yechimlarini taqdim etamiz.",
      },
      image: {
        url: "/uploads/Art2_0025.webp",
        public_id: "news-executive-launch",
        alt: "Executive Collection Launch",
      },
      isActive: true,
      order: 1,
    });
    console.log("✅ Seeded News");

    await disconnectDB();
    console.log(`\n🎉 Full database seeding completed successfully (${successCount} products in PostgreSQL)!\n`);
  } catch (error) {
    console.error("\n❌ Seeding failed:", error);
    await disconnectDB();
    process.exit(1);
  }
};

runSeedFromData();
