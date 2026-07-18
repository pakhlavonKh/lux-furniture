/**
 * validate_seeds.mjs (v2) — валидатор каталога против справочника SKU-MANAKU.
 *
 * ВАЖНО: источник истины — src/data/catalogData.ts (фронтенд).
 * Валидатор парсит catalogData.ts ТЕМ ЖЕ способом, что и seed-products-script.js,
 * чтобы проверять ровно то, что реально попадёт в базу.
 *
 * Запуск:  node backend/src/scripts/validate_seeds.mjs
 * Выход 0 = чисто. Выход 1 = ошибки (список в stdout).
 *
 * Ожидает: src/data/catalogData.ts и backend/src/data/sku_catalog.csv
 */
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------- парсинг catalogData.ts (идентично seed-products-script.js) ----------
const catalogDataPath = join(__dirname, "../../../src/data/catalogData.ts");
let productsData = [];
try {
  const fileContent = readFileSync(catalogDataPath, "utf-8");
  const m = fileContent.match(/const products:\s*CatalogProduct\[\]\s*=\s*\[([\s\S]*?)\];/);
  if (!m) throw new Error("не найден массив products в catalogData.ts");
  productsData = new Function(`return [${m[1]}]`)();
} catch (err) {
  console.error("✗ Не удалось распарсить catalogData.ts:", err.message);
  console.error("  Если вы меняли файл — проверьте, что внутри массива нет `];` в строках/комментариях.");
  process.exit(1);
}

// ---------- загрузка справочника SKU (CSV с кавычками) ----------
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
const csvRows = parseCSV(readFileSync(join(__dirname, "../data/sku_catalog.csv"), "utf-8"));
const header = csvRows[0];
const col = (n) => header.indexOf(n);
const catalogSkus = new Set(csvRows.slice(1).map((r) => r[col("sku_proposed_unique")]).filter(Boolean));

// ---------- правила ----------
const SKU_RE = /^(OFF|HOM|KDS|KCH)-[A-Z]{3}-[A-Z]{3}-(L16|L32|M16|M19|VNR|MTL)-[A-Z0-9-]+$/;
// Белый список = id из массива subcategories в catalogData.ts
const SUBCATEGORIES = new Set([
  "office-desks",
  "office-side-cabinets",
  "office-conference-tables",
  "office-coffee-tables",
  "office-mobile-cabinets",
  "office-credenzas",
  "office-document-cabinets",
  "office-wardrobes",
  "office-accessories",
  "office-screens",
  "office-reception",
  "office-sets",
  "home-beds",
  "home-desks",
  "home-side-cabinets",
  "home-chests",
  "home-wardrobes",
  "home-accessories",
  "kitchen-document-cabinets",
]);
const IKPU_FALLBACK = "507144100000003"; // fallback из seed-products-script.js — не должен размножаться

const errors = [];
const warn = [];
const seenSlug = new Map();
const seenSku = new Map();
const ikpuByValue = new Map();

for (const p of productsData) {
  const tag = `id=${p.id} (${p.slug})`;
  const slugLc = (p.slug ?? "").toLowerCase(); // сид приводит slug к lowercase — проверяем коллизии ПОСЛЕ приведения

  if (seenSlug.has(slugLc)) errors.push(`${tag}: slug после toLowerCase() дублирует id=${seenSlug.get(slugLc)}`);
  seenSlug.set(slugLc, p.id);

  // sku товара: обязателен, из справочника, уникален
  if (!p.sku) {
    errors.push(`${tag}: отсутствует поле sku (сид подставит "${slugLc}-default" — это НЕ артикул из SKU-MANAKU)`);
  } else {
    const skuBase = p.sku.replace(/-\d{2}$/, "");
    if (!SKU_RE.test(p.sku) && !SKU_RE.test(skuBase))
      errors.push(`${tag}: sku "${p.sku}" не в формате КАТ-СЕР-ТИП-МАТ-РАЗМЕР`);
    if (!catalogSkus.has(p.sku)) errors.push(`${tag}: sku "${p.sku}" отсутствует в sku_catalog.csv`);
    if (seenSku.has(p.sku)) errors.push(`${tag}: дубль sku с id=${seenSku.get(p.sku)}`);
    seenSku.set(p.sku, p.id);
  }

  // sku вариантов: если у товара есть variants, у каждого должен быть детерминированный sku
  for (const v of p.variants ?? []) {
    if (!v.sku) warn.push(`${tag}: вариант ${v.id} без sku — сид сгенерирует "${slugLc}-${v.id}" вне справочника`);
    else if (p.sku && !v.sku.startsWith(p.sku)) warn.push(`${tag}: sku варианта "${v.sku}" не производен от sku товара`);
    if (v.image && /[`'"]/.test(v.image)) errors.push(`${tag}: мусорный символ в картинке варианта "${v.image}"`);
  }

  // ИКПУ: непустой и не равный молчаливому fallback-у
  if (!p.ikpuCode || !/^\d{15,17}$/.test(p.ikpuCode)) {
    errors.push(`${tag}: пустой/некорректный ikpuCode "${p.ikpuCode}" (сид молча подставит ${IKPU_FALLBACK})`);
  } else {
    if (!ikpuByValue.has(p.ikpuCode)) ikpuByValue.set(p.ikpuCode, []);
    ikpuByValue.get(p.ikpuCode).push(p.id);
  }

  if (!SUBCATEGORIES.has(p.subcategoryId))
    errors.push(`${tag}: subcategoryId "${p.subcategoryId}" не в белом списке`);

  if (!p.basePrice || p.basePrice <= 0)
    errors.push(`${tag}: basePrice отсутствует или <= 0 (сид подставит 0 — товар с нулевой ценой уйдёт в базу)`);
  if (p.basePrice === 5850) warn.push(`${tag}: basePrice=5850 — заглушка`);
  if (p.basePrice > 0 && p.basePrice < 100000)
    warn.push(`${tag}: basePrice=${p.basePrice} — фронт показывает цену в UZS без множителя; ${p.basePrice} UZS ≈ цена чашки чая. Проверить единицы!`);

  for (const img of p.images ?? []) {
    if (/[`'"]/.test(img)) errors.push(`${tag}: мусорный символ в имени картинки "${img}"`);
    if (/\s{2,}/.test(img)) errors.push(`${tag}: двойной пробел в имени картинки "${img}"`);
    if (/Gemini_Generated/i.test(img)) warn.push(`${tag}: AI-заглушка вместо фото`);
  }
}

// ИКПУ, размноженный на 3+ товаров, — почти наверняка копипаст
for (const [code, ids] of ikpuByValue) {
  if (ids.length >= 3) warn.push(`ikpuCode ${code} присвоен ${ids.length} товарам (id: ${ids.join(",")}) — проверить`);
}

// ---------- отчёт ----------
console.log(`Источник: catalogData.ts | товаров: ${productsData.length}`);
console.log(`Ошибок: ${errors.length} | Предупреждений: ${warn.length}\n`);
if (errors.length) {
  console.log("=== ОШИБКИ (блокируют сид) ===");
  errors.forEach((e) => console.log("  ✗ " + e));
}
if (warn.length) {
  console.log("\n=== ПРЕДУПРЕЖДЕНИЯ ===");
  warn.forEach((w) => console.log("  ⚠ " + w));
}
process.exit(errors.length ? 1 : 0);
