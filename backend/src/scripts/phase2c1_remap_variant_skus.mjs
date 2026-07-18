/**
 * phase-2c-1: перепривязка реальных SKU на варианты catalogData.ts.
 *
 * Ключ: (серия, наименование из комментария, size, material).
 * UECLID (комментарий) → EUCLID (CSV).
 * ЛДСП↔L16, ЛМДФ/МДФ↔M16; для BED/COFFEETABLE/CONFERENCE — без фильтра материала.
 *
 * Запуск: node backend/src/scripts/phase2c1_remap_variant_skus.mjs
 */
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "../../..");
const CATALOG_PATH = join(ROOT, "src/data/catalogData.ts");
const CSV_PATH = join(ROOT, "backend/src/data/sku_catalog.csv");
const AMB_PATH = join(ROOT, "AMBIGUITIES.md");

const MAT_MAP = { ЛДСП: "L16", "ЛМДФ/МДФ": "M16" };
const SERIES_MAP = { UECLID: "EUCLID" };
const NO_MAT_FILTER_SHEETS = new Set(["BED", "COFFEETABLE", "CONFERENCE"]);
const SECTION_SHEETS = {
  board: ["ЛДСП", "ЛМДФ-МДФ"],
  conference: ["CONFERENCE"],
  workplace: ["WORKPLACE"],
  coffeetable: ["COFFEETABLE"],
  bed: ["BED"],
  kitchen: ["BED"],
};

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

function normSize(s) {
  if (s == null || s === undefined) return "";
  return String(s).trim();
}

const csvRows = parseCSV(readFileSync(CSV_PATH, "utf-8"));
const header = csvRows[0];
const col = (n) => header.indexOf(n);
const csvEntries = csvRows.slice(1).map((r, i) => ({
  i,
  sheet: r[col("sheet")],
  series: r[col("series")],
  name: r[col("name")],
  size: normSize(r[col("size")]),
  material: r[col("material")],
  sku: r[col("sku_proposed_unique")],
  used: false,
}));

let catalogText = readFileSync(CATALOG_PATH, "utf-8");
const productsMatch = catalogText.match(/const products:\s*CatalogProduct\[\]\s*=\s*\[([\s\S]*?)\];/);
if (!productsMatch) throw new Error("products array not found");
const productsData = new Function(`return [${productsMatch[1]}]`)();

const commentById = new Map();
const commentRe =
  /\/\/\s*([^|\n]+?)\s*\|\s*series:\s*([^|]+?)\s*\|\s*source sheet section:\s*(\w+)\s*\n\s*\{\s*\n\s*id:\s*"(\d+)"/g;
let cm;
while ((cm = commentRe.exec(catalogText))) {
  commentById.set(cm[4], {
    name: cm[1].trim(),
    series: cm[2].trim(),
    section: cm[3].trim(),
  });
}

/** @type {Map<string, string>} variantId -> newSku */
const assignments = new Map();
/** unique duplicate keys documented once */
const ambDupKeys = new Map();
const ambMissing = [];
let realCount = 0;
let synthCount = 0;

for (const p of productsData) {
  const meta = commentById.get(String(p.id));
  if (!meta) {
    for (const v of p.variants ?? []) {
      if (!v.sku) continue;
      synthCount++;
      ambMissing.push({
        id: p.id,
        vid: v.id,
        name: "(no comment)",
        series: "?",
        size: v.size,
        material: v.material,
        sku: v.sku,
      });
    }
    continue;
  }

  const sheets = SECTION_SHEETS[meta.section] || [];
  const ignoreMat = sheets.some((s) => NO_MAT_FILTER_SHEETS.has(s));
  const series = SERIES_MAP[meta.series] || meta.series;

  for (const v of p.variants ?? []) {
    const matCode = MAT_MAP[v.material];
    const vSize = normSize(v.size);

    const matchKey = (e, { requireFree }) => {
      if (requireFree && e.used) return false;
      if (!e.series || !e.name) return false;
      if (e.series !== series) return false;
      if (e.name !== meta.name) return false;
      if (e.size !== vSize) return false;
      if (sheets.length && !sheets.includes(e.sheet)) return false;
      if (!ignoreMat && matCode && e.material !== matCode) return false;
      return true;
    };

    const allForKey = csvEntries.filter((e) => matchKey(e, { requireFree: false }));
    const candidates = allForKey.filter((e) => !e.used).sort((a, b) => a.i - b.i);

    if (candidates.length === 0) {
      synthCount++;
      ambMissing.push({
        id: p.id,
        vid: v.id,
        name: meta.name,
        series: meta.series,
        size: vSize || "(пусто)",
        material: v.material,
        sku: v.sku,
      });
      continue;
    }

    const pick = candidates[0];
    if (allForKey.length > 1) {
      const key = `${series}|${meta.name}|${vSize}|${ignoreMat ? "*" : matCode || ""}`;
      if (!ambDupKeys.has(key)) {
        ambDupKeys.set(key, {
          id: p.id,
          vid: v.id,
          name: meta.name,
          series: meta.series,
          csvSeries: series,
          size: vSize || "(пусто)",
          material: ignoreMat ? "(без фильтра)" : v.material,
          picked: pick.sku,
          alternatives: allForKey.map((e) => e.sku),
        });
      }
    }

    pick.used = true;
    assignments.set(v.id, pick.sku);
    realCount++;
  }
}

// Apply replacements by variant id (unique)
let replaced = 0;
for (const [vid, newSku] of assignments) {
  const re = new RegExp(
    `(id:\\s*"${vid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[\\s\\S]*?sku:\\s*")([^"]+)(")`,
    "m"
  );
  const next = catalogText.replace(re, (_, a, _old, c) => {
    replaced++;
    return `${a}${newSku}${c}`;
  });
  if (next === catalogText) {
    console.warn("WARN: no replace for variant", vid, "→", newSku);
  }
  catalogText = next;
}

writeFileSync(CATALOG_PATH, catalogText, "utf-8");

// Update AMBIGUITIES.md — append/replace 2C sections
let amb = readFileSync(AMB_PATH, "utf-8");
const sectionStart = "\n## Phase 2C — per-size / per-material SKUs\n";
const cut = amb.indexOf(sectionStart);
if (cut !== -1) amb = amb.slice(0, cut).replace(/\s*$/, "\n");

const dupLines = [...ambDupKeys.values()]
  .map(
    (d) =>
      `- id=${d.id} / ${d.vid}: ${d.series} «${d.name}» ${d.size} ${d.material} → взят ${d.picked} (дубли Excel: ${d.alternatives.join(", ")})`
  )
  .join("\n");

const missLines = ambMissing
  .map(
    (a) =>
      `- id=${a.id} / ${a.vid}: ${a.series} «${a.name}» ${a.size} ${a.material} — оставлен синтетический ${a.sku}`
  )
  .join("\n");

const usedNamed = csvEntries.filter((e) => e.sku && e.series && e.name && e.used).length;
const unusedNamed = csvEntries.filter((e) => e.sku && e.series && e.name && !e.used).length;

amb += `
## Phase 2C — per-size / per-material SKUs

Контекст: в Excel/CSV каждый размер и материал имеет собственный артикул. Синтетические суффиксы \`-V1..Vn\` на вариантах заменены на \`sku_proposed_unique\` из \`sku_catalog.csv\` (фаза 2C-1). Базовый \`product.sku\` не менялся.

Серия в комментариях каталога \`UECLID\` ↔ CSV \`EUCLID\`. Материал: \`ЛДСП\`↔\`L16\`, \`ЛМДФ/МДФ\`↔\`M16\`. Листы BED / COFFEETABLE / CONFERENCE — поиск без фильтра материала.

### 2C: дубли Excel

Комбинация (серия+имя+размер[+материал]) встречается в CSV несколько раз (суффиксы \`-01\`/\`-02\`). Взята первая свободная строка по порядку CSV. Таких комбинаций: ${ambDupKeys.size}.

${dupLines || "_нет_"}

### 2C: нет строки в CSV

Вариант не нашёл свободной строки CSV — оставлен синтетический \`-V\` sku. Всего: ${ambMissing.length}.

${missLines || "_нет_"}

### 2C-1 итог

- Вариантов с реальным SKU: ${realCount}
- Вариантов с синтетическим \`-V\`: ${synthCount}
- Именованных строк CSV занято: ${usedNamed}; свободно: ${unusedNamed}
`;

writeFileSync(AMB_PATH, amb.replace(/\s*$/, "\n"), "utf-8");

console.log(
  JSON.stringify(
    {
      realCount,
      synthCount,
      replaced,
      ambDupKeys: ambDupKeys.size,
      ambMissing: ambMissing.length,
      usedNamed,
      unusedNamed,
      csvTotal: csvEntries.length,
    },
    null,
    2
  )
);
