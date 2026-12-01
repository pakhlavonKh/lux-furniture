/**
 * validate_seeds.mjs (v2) — валидатор каталога против справочника SKU-MANAKU.
 *
 * ВАЖНО: источник истины — src/data/catalogData.ts (фронтенд).
 * Валидатор парсит catalogData.ts ТЕМ ЖЕ способом, что и seed-products-script.js,
 * чтобы проверять ровно то, что реально попадёт в базу.
 *
 * Запуск:  node backend/src/scripts/validate_seeds.mjs
 * Выход 0 = чисто (или только допустимые предупреждения). Выход 1 = ошибки.
 *
 * Ожидает: src/data/catalogData.ts, backend/src/data/sku_catalog.csv, AMBIGUITIES.md
 *
 * Допустимые остатки (phase-2/3 → warning, не blocker):
 *   - пустой/некорректный ikpuCode (сид SKIP)
 *   - basePrice отсутствует или <= 0 (сид SKIP)
 *   - отсутствует sku у id=296, 297 (нет серии в CSV)
 *
 * Phase 2C-1: sku варианта либо есть в sku_catalog.csv, либо помечен в
 * AMBIGUITIES.md («2C: нет строки в CSV»). Суффикс -V допустим только во втором случае.
 * Один реальный SKU — не более чем у одного варианта (совпадение с product.sku того же товара ок).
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

// ---------- AMBIGUITIES: синтетические -V, разрешённые секцией 2C ----------
const ambText = readFileSync(join(__dirname, "../../../AMBIGUITIES.md"), "utf-8");
const amb2cMissing = new Set();
{
  const m = ambText.match(/### 2C: нет строки в CSV([\s\S]*?)(?=\n### |\n## |$)/);
  if (m) {
    for (const line of m[1].split("\n")) {
      const vm = line.match(/\bid=(\d+)\s*\/\s*([0-9]+-[0-9]+)\b/);
      const sm = line.match(/синтетический\s+(\S+)/);
      if (vm) amb2cMissing.add(`${vm[1]}:${vm[2]}`);
      if (sm) amb2cMissing.add(sm[1]);
    }
  }
}
const SYNTH_V_RE = /-V\d+$/;

// ---------- правила ----------
const SKU_RE = /^(OFF|HOM|KDS|KCH)-[A-Z]{3}-[A-Z]{3}-(L16|L32|M16|M19|VNR|MTL)-[A-Z0-9-]+$/;
// Белый список = id из массива subcategories в src/data/catalogStructure.ts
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
const IKPU_FALLBACK = "507144100000003"; // legacy fallback — сид больше не подставляет

const errors = [];
const warn = [];
const seenSlug = new Map();
const seenSku = new Map(); // product.sku → product id
const seenVariantSku = new Map(); // real variant sku → "id/vid"
const ikpuByValue = new Map();

for (const p of productsData) {
  const tag = `id=${p.id} (${p.slug})`;
  const slugLc = (p.slug ?? "").toLowerCase(); // сид приводит slug к lowercase — проверяем коллизии ПОСЛЕ приведения

  if (seenSlug.has(slugLc)) errors.push(`${tag}: slug после toLowerCase() дублирует id=${seenSlug.get(slugLc)}`);
  seenSlug.set(slugLc, p.id);

  // sku товара: обязателен, из справочника, уникален среди товаров
  // Допустимый остаток (phase-2/3): id=296, 297 — нет серии в CSV → warning, не blocker
  if (!p.sku) {
    const msg = `${tag}: отсутствует поле sku (сид подставит "${slugLc}-default" — это НЕ артикул из SKU-MANAKU)`;
    if (Number(p.id) === 296 || Number(p.id) === 297) warn.push(msg);
    else errors.push(msg);
  } else {
    const skuBase = p.sku.replace(/-\d{2}$/, "");
    if (!SKU_RE.test(p.sku) && !SKU_RE.test(skuBase))
      errors.push(`${tag}: sku "${p.sku}" не в формате КАТ-СЕР-ТИП-МАТ-РАЗМЕР`);
    if (!catalogSkus.has(p.sku)) errors.push(`${tag}: sku "${p.sku}" отсутствует в sku_catalog.csv`);
    if (seenSku.has(p.sku)) errors.push(`${tag}: дубль sku с id=${seenSku.get(p.sku)}`);
    seenSku.set(p.sku, p.id);
  }

  // sku вариантов (phase 2C-1): реальный из CSV, либо синтетический -V из AMBIGUITIES 2C
  for (const v of p.variants ?? []) {
    if (!v.sku) {
      warn.push(`${tag}: вариант ${v.id} без sku — сид сгенерирует "${slugLc}-${v.id}" вне справочника`);
    } else if (catalogSkus.has(v.sku)) {
      const prev = seenVariantSku.get(v.sku);
      if (prev) errors.push(`${tag}: вариант ${v.id} sku "${v.sku}" уже у варианта ${prev}`);
      else seenVariantSku.set(v.sku, `${p.id}/${v.id}`);
      // совпадение с product.sku того же товара — ожидаемо (базовый = первый размер)
      if (seenSku.has(v.sku) && seenSku.get(v.sku) !== p.id) {
        errors.push(
          `${tag}: вариант ${v.id} sku "${v.sku}" совпадает с product.sku id=${seenSku.get(v.sku)}`
        );
      }
    } else if (SYNTH_V_RE.test(v.sku)) {
      const allowed =
        amb2cMissing.has(v.sku) || amb2cMissing.has(`${p.id}:${v.id}`);
      if (!allowed) {
        errors.push(
          `${tag}: вариант ${v.id} синтетический sku "${v.sku}" не помечен в AMBIGUITIES.md (2C: нет строки в CSV)`
        );
      }
    } else {
      errors.push(
        `${tag}: вариант ${v.id} sku "${v.sku}" отсутствует в sku_catalog.csv и не синтетический -V`
      );
    }
    if (v.image && /[`'"]/.test(v.image)) errors.push(`${tag}: мусорный символ в картинке варианта "${v.image}"`);
  }

  // ИКПУ: непустой
  // Допустимый остаток (phase-3 / PRICING_TODO): пустой ikpuCode → warning; сид SKIP-ает товар
  if (!p.ikpuCode || !/^\d{15,17}$/.test(p.ikpuCode)) {
    warn.push(
      `${tag}: пустой/некорректный ikpuCode "${p.ikpuCode}" (сид SKIP; не подставит ${IKPU_FALLBACK})`
    );
  } else {
    if (!ikpuByValue.has(p.ikpuCode)) ikpuByValue.set(p.ikpuCode, []);
    ikpuByValue.get(p.ikpuCode).push(p.id);
  }

  if (!SUBCATEGORIES.has(p.subcategoryId))
    errors.push(`${tag}: subcategoryId "${p.subcategoryId}" не в белом списке`);

  // Допустимый остаток (phase-3 / PRICING_TODO): basePrice<=0 → warning; сид SKIP-ает товар
  if (!p.basePrice || p.basePrice <= 0)
    warn.push(
      `${tag}: basePrice отсутствует или <= 0 (сид SKIP — товар не уйдёт в базу)`
    );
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

// ---------- seedable count (sku + valid ikpu + price>0) ----------
const seedable = productsData.filter(
  (p) =>
    p.sku &&
    p.ikpuCode &&
    /^\d{15,17}$/.test(p.ikpuCode) &&
    p.basePrice != null &&
    p.basePrice > 0
);

// ---------- отчёт ----------
console.log(`Источник: catalogData.ts | товаров: ${productsData.length}`);
console.log(`Готовы к сиду (sku+ikpu+price): ${seedable.length}`);
console.log(`Ошибок: ${errors.length} | Предупреждений: ${warn.length}\n`);
if (errors.length) {
  console.log("=== ОШИБКИ (блокируют сид) ===");
  errors.forEach((e) => console.log("  ✗ " + e));
}
if (warn.length) {
  console.log("=== ПРЕДУПРЕЖДЕНИЯ ===");
  // Сводка по допустимым остаткам (ikpu/price), чтобы не заливать stdout
  const ikpuWarn = warn.filter((w) => w.includes("ikpuCode"));
  const priceWarn = warn.filter(
    (w) => w.includes("basePrice отсутствует") || /basePrice=\d/.test(w)
  );
  const otherWarn = warn.filter(
    (w) =>
      !w.includes("ikpuCode") &&
      !w.includes("basePrice отсутствует") &&
      !/basePrice=\d/.test(w)
  );
  if (ikpuWarn.length) {
    console.log(
      `  ⚠ пустой/некорректный ikpuCode: ${ikpuWarn.length} товар(ов) (см. PRICING_TODO.md)`
    );
  }
  if (priceWarn.length) {
    console.log(
      `  ⚠ basePrice отсутствует или подозрительный: ${priceWarn.length} товар(ов) (см. PRICING_TODO.md)`
    );
  }
  otherWarn.forEach((w) => console.log("  ⚠ " + w));
}
process.exit(errors.length ? 1 : 0);
