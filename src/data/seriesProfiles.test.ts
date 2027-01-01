// What the site says about a series: texts of the printed catalogue and characteristics.
import { getTranslations, type Language } from "@/contexts/LanguageContext";
import { loadStaticProducts } from "@/data/staticCatalog";
import { collections, localized } from "@/lib/catalog";
import { interpolate } from "@/lib/format";
import { productFactRows, seriesRows } from "@/lib/seriesFacts";
import { WARRANTY_MONTHS } from "./companyInfo";
import { getSeriesProfile } from "./seriesProfiles";

const LANGUAGES: Language[] = ["ru", "uz", "en"];
const IDS = collections.map((c) => c.id);

/** A missing text stays a key ("seriesPage.facts…"), the tests look for it. */
const translator = (language: Language) => (key: string, vars?: Record<string, string | number>) => {
  const found = key
    .split(".")
    .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], getTranslations(language));
  return typeof found === "string" ? interpolate(found, vars) : key;
};

describe("texts of the series", () => {
  it("are written in three languages for every series the catalogue describes", () => {
    const described = IDS.filter((id) => getSeriesProfile(id)!.about.length > 0);
    expect(described).toHaveLength(13);
    for (const id of described) {
      const { lead, about } = getSeriesProfile(id)!;
      for (const text of [lead, ...about]) {
        const all = LANGUAGES.map((language) => localized(text, language));
        expect(new Set(all).size, `${id}: ${text.ru}`).toBe(3);
        // Typographic apostrophes would make a second spelling of the same Uzbek letters.
        expect(all[1]).not.toMatch(/[‘’ʻʼ]/);
      }
    }
  });

  it("recommend series that exist and have models", () => {
    const used = new Set(loadStaticProducts().flatMap((p) => p.collections ?? []));
    for (const id of IDS) {
      for (const related of getSeriesProfile(id)!.relatedSlugs) {
        expect(used.has(related), `${id} → ${related}`).toBe(true);
        expect(related).not.toBe(id);
      }
    }
  });
});

describe("characteristics", () => {
  it("have a word in every language", () => {
    for (const language of LANGUAGES) {
      const t = translator(language);
      for (const id of IDS) {
        const rows = seriesRows(getSeriesProfile(id)!, t, language);
        for (const [label, value] of rows) {
          expect(`${label}${value}`, `${language} ${id}`).not.toMatch(/seriesPage|product\.|\{|undefined/);
          expect(value).not.toBe("");
        }
        expect(new Set(rows.map(([label]) => label)).size).toBe(rows.length);
      }
    }
  });

  it("say about one piece only what concerns it", () => {
    const t = translator("ru");
    const labels = (...args: [string, Parameters<typeof productFactRows>[1], boolean]) =>
      productFactRows(getSeriesProfile(args[0]), args[1], args[2], t, "ru").map(([label]) => label);
    expect(labels("alto", "desks", false)).toEqual(["Столешница", "Покрытие", "Каркас", "Кромка", "Сборка"]);
    expect(labels("alto", "document-cabinets", true)).toEqual(["Покрытие", "Задняя стенка", "Кромка", "Фурнитура", "Сборка"]);
    // Nothing is known about the series: only what is common to the whole shop.
    expect(labels("malm", "beds", false)).toEqual(["Кромка"]);
  });

  it("name one term of the warranty", () => {
    const t = translator("ru");
    const rows = new Map(seriesRows(getSeriesProfile("metar")!, t, "ru"));
    expect(rows.get("Гарантия производителя")).toBe(`До ${WARRANTY_MONTHS} мес. по договору`);
    expect(rows.get("Материалы")).toBe("МДФ со шпоном ценных пород дерева, металл");
  });
});
