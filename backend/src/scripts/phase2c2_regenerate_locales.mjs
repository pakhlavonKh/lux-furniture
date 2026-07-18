/**
 * Phase 2C-2: regenerate products.catalog.items + collections.items
 * in ru/en/uz.json from catalogData.ts comments.
 *
 * Usage: node backend/src/scripts/phase2c2_regenerate_locales.mjs
 * Verify only: node backend/src/scripts/phase2c2_regenerate_locales.mjs --verify
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../..");
const CATALOG = path.join(ROOT, "src/data/catalogData.ts");
const LOCALES = {
  ru: path.join(ROOT, "src/locales/ru.json"),
  en: path.join(ROOT, "src/locales/en.json"),
  uz: path.join(ROOT, "src/locales/uz.json"),
};
const TODO_PATH = path.join(ROOT, "LOCALES_TODO.md");

/** Excel typo: series id/comment UECLID → display EUCLID */
function displaySeries(series) {
  return series === "UECLID" ? "EUCLID" : series;
}

function getByPath(obj, keyPath) {
  const parts = keyPath.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object" || !(p in cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function setByPath(obj, keyPath, value) {
  const parts = keyPath.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!(p in cur) || typeof cur[p] !== "object" || cur[p] === null) {
      cur[p] = {};
    }
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
}

function parseCatalog(src) {
  // Product blocks: comment immediately above { id: "N"
  // Forms:
  //   // Name | series: SERIES | source sheet section: ...
  //   // Name | source sheet section: ...   (no series, e.g. kitchen)
  const productRe =
    /\/\/\s*(.+?)\s*\|\s*(?:series:\s*([^|]+?)\s*\|\s*)?source sheet section:[^\n]*\n\s*\{\s*\n\s*id:\s*"(\d+)"/g;
  const products = [];
  for (const m of src.matchAll(productRe)) {
    const name = m[1].trim();
    const series = (m[2] || "").trim();
    const id = m[3];
    products.push({ id, name, series });
  }

  // Collections: id + nameKey comment with SERIES NAME
  const collectionRe =
    /id:\s*"([^"]+)",\s*\n\s*slug:\s*"[^"]+",\s*\n\s*nameKey:\s*"collections\.items\.([^"]+)\.name",\s*\/\/\s*(.+)/g;
  const collections = [];
  for (const m of src.matchAll(collectionRe)) {
    collections.push({
      id: m[1],
      key: m[2],
      seriesLabel: m[3].trim(),
    });
  }

  // All nameKeys in catalogData
  const nameKeys = [...src.matchAll(/nameKey:\s*"([^"]+)"/g)].map((m) => m[1]);

  // Subcategory Russian labels from trailing comments
  const subcatRe =
    /nameKey:\s*"(subcategories\.[^"]+)",\s*\/\/\s*(.+)/g;
  const subcategoryLabels = {};
  for (const m of src.matchAll(subcatRe)) {
    subcategoryLabels[m[1]] = m[2].trim();
  }

  return { products, collections, nameKeys, subcategoryLabels };
}

function buildProductItems(products) {
  const items = {};
  for (const p of products) {
    const series = p.series ? displaySeries(p.series) : "";
    items[p.id] = {
      name: p.name,
      shortDescription: series ? `${p.name} ${series}` : p.name,
      description: "",
    };
  }
  return items;
}

function buildCollectionItems(collections) {
  const items = {};
  for (const c of collections) {
    // Locale name = series display name; ueclid → EUCLID
    const name =
      c.key === "ueclid" || c.seriesLabel === "UECLID"
        ? "EUCLID"
        : c.seriesLabel;
    items[c.key] = {
      name,
      description: "",
    };
  }
  return items;
}

function ensureCategoryNames(locale, lang) {
  // Source labels (ru). For en/uz: keep existing translated strings; fill gaps with RU + TODO.
  const ruDefaults = {
    office: "Офисная мебель",
    home: "Домашняя мебель",
    kitchen: "Кухонная мебель",
  };
  if (!locale.categories || typeof locale.categories !== "object") {
    locale.categories = {};
  }
  for (const [id, name] of Object.entries(ruDefaults)) {
    const cur = locale.categories[id];
    if (typeof cur === "string" && cur.trim()) continue;
    if (cur && typeof cur === "object" && typeof cur.name === "string" && cur.name.trim()) {
      continue;
    }
    if (cur && typeof cur === "object") {
      if (!cur.name) cur.name = name;
    } else {
      locale.categories[id] = name;
    }
    void lang;
  }
}

function ensureSubcategoryNames(locale, subcategoryLabels, lang) {
  if (!locale.subcategories || typeof locale.subcategories !== "object") {
    locale.subcategories = {};
  }
  for (const [fullKey, ruLabel] of Object.entries(subcategoryLabels)) {
    // fullKey = "subcategories.office-desks"
    const id = fullKey.replace(/^subcategories\./, "");
    const cur = locale.subcategories[id];
    if (typeof cur === "string" && cur.trim()) continue;
    // Temporary: RU label for all langs (listed in LOCALES_TODO)
    const name = ruLabel;
    if (cur && typeof cur === "object") {
      if (!cur.name || !String(cur.name).trim()) cur.name = name;
    } else {
      locale.subcategories[id] = name;
    }
    void lang;
  }
}

function writeLocalesTodo({ products, collections, subcategoryLabels }) {
  const lines = [];
  lines.push("# LOCALES_TODO — переводы en / uz");
  lines.push("");
  lines.push(
    "Сгенерировано фазой 2C-2. В `en.json` и `uz.json` значения временно = русские (или серийные имена)."
  );
  lines.push(
    "**Не подставлять машинный перевод без пометки.** Отдать переводчику."
  );
  lines.push("");
  lines.push("## Статус");
  lines.push("");
  lines.push("| Локаль | products.catalog.items | collections.items |");
  lines.push("|--------|------------------------|-------------------|");
  lines.push("| ru | готово (источник) | готово (имя серии) |");
  lines.push("| en | TODO: перевод name + shortDescription | TODO: description (name = серия OK) |");
  lines.push("| uz | TODO: перевод name + shortDescription | TODO: description (name = серия OK) |");
  lines.push("");
  lines.push("## products.catalog.items (1–" + products.length + ")");
  lines.push("");
  lines.push("| id | name (ru) | shortDescription (ru) | en | uz |");
  lines.push("|----|-----------|----------------------|----|----|");
  for (const p of products) {
    const series = p.series ? displaySeries(p.series) : "";
    const short = series ? `${p.name} ${series}` : p.name;
    lines.push(
      `| ${p.id} | ${p.name} | ${short} | TODO | TODO |`
    );
  }
  lines.push("");
  lines.push("## collections.items");
  lines.push("");
  lines.push(
    "Ключи = id коллекции из catalogData. `name` = имя серии (для `ueclid` → **EUCLID**). `description` пока пустой — нужен маркетинговый текст."
  );
  lines.push("");
  lines.push("| key | name | description ru | description en | description uz |");
  lines.push("|-----|------|----------------|----------------|----------------|");
  for (const c of collections) {
    const name =
      c.key === "ueclid" || c.seriesLabel === "UECLID"
        ? "EUCLID"
        : c.seriesLabel;
    lines.push(`| ${c.key} | ${name} | TODO | TODO | TODO |`);
  }
  lines.push("");
  lines.push("## subcategories (временный RU во всех локалях)");
  lines.push("");
  lines.push("| key | label (ru) | en | uz |");
  lines.push("|-----|------------|----|----|");
  for (const [fullKey, label] of Object.entries(subcategoryLabels)) {
    const id = fullKey.replace(/^subcategories\./, "");
    lines.push(`| ${id} | ${label} | TODO | TODO |`);
  }
  lines.push("");
  lines.push("## categories");
  lines.push("");
  lines.push("| key | ru | en | uz |");
  lines.push("|-----|----|----|----|");
  lines.push("| office | Офисная мебель | Office furniture (проверьте) | TODO |");
  lines.push("| home | Домашняя мебель | Home furniture (проверьте) | TODO |");
  lines.push("| kitchen | Кухонная мебель | Kitchen furniture (проверьте) | TODO |");
  lines.push("");

  fs.writeFileSync(TODO_PATH, lines.join("\n"), "utf8");
  console.log("Wrote", TODO_PATH);
}

function verify(ru, nameKeys) {
  const missing = [];
  for (const key of nameKeys) {
    const val = getByPath(ru, key);
    if (typeof val !== "string" || !val.trim()) {
      missing.push(key);
    }
  }
  return missing;
}

function regenerate() {
  const src = fs.readFileSync(CATALOG, "utf8");
  const { products, collections, nameKeys, subcategoryLabels } =
    parseCatalog(src);

  console.log(
    `Parsed products=${products.length}, collections=${collections.length}, nameKeys=${nameKeys.length}`
  );
  if (products.length !== 297) {
    console.warn(`WARN: expected 297 products, got ${products.length}`);
  }
  if (collections.length !== 52) {
    console.warn(`WARN: expected 52 collections, got ${collections.length}`);
  }

  const productItems = buildProductItems(products);
  const collectionItems = buildCollectionItems(collections);

  for (const [lang, filePath] of Object.entries(LOCALES)) {
    const locale = JSON.parse(fs.readFileSync(filePath, "utf8"));

    if (!locale.products) locale.products = {};
    if (!locale.products.catalog) locale.products.catalog = {};
    locale.products.catalog.items = productItems;

    if (!locale.collections) locale.collections = {};
    locale.collections.items = collectionItems;

    ensureCategoryNames(locale, lang);
    ensureSubcategoryNames(locale, subcategoryLabels, lang);

    fs.writeFileSync(filePath, JSON.stringify(locale, null, 2) + "\n", "utf8");
    console.log("Updated", filePath);
  }

  writeLocalesTodo({ products, collections, subcategoryLabels });

  const ru = JSON.parse(fs.readFileSync(LOCALES.ru, "utf8"));
  const missing = verify(ru, nameKeys);
  if (missing.length) {
    console.error("VERIFY FAIL: missing/empty nameKeys:", missing.length);
    console.error(missing.slice(0, 50).join("\n"));
    process.exit(1);
  }
  console.log(`VERIFY OK: ${nameKeys.length} nameKeys have non-empty name in ru.json`);
}

function verifyOnly() {
  const src = fs.readFileSync(CATALOG, "utf8");
  const { nameKeys } = parseCatalog(src);
  const ru = JSON.parse(fs.readFileSync(LOCALES.ru, "utf8"));
  const missing = verify(ru, nameKeys);
  if (missing.length) {
    console.error("VERIFY FAIL:", missing.length);
    for (const m of missing) console.error(" ", m);
    process.exit(1);
  }
  console.log(`VERIFY OK: ${nameKeys.length} nameKeys`);
}

const args = process.argv.slice(2);
if (args.includes("--verify")) {
  verifyOnly();
} else {
  regenerate();
}
