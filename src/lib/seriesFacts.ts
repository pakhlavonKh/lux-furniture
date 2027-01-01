// src/lib/seriesFacts.ts — characteristics in words: all of them on the page of a series, and on the
// page of a product those that concern its type.
import type { Language } from "@/contexts/LanguageContext";
import { WARRANTY_MONTHS } from "@/data/companyInfo";
import type { FurnitureTypeId } from "@/data/furnitureTypes";
import type { SeriesFacts, SeriesProfile } from "@/data/seriesProfiles";
import { localized } from "@/lib/catalog";

type Translate = (key: string, vars?: Record<string, string | number>) => string;
type Row = [label: string, value: string];
/** The edge is the same for the whole shop. */
type Fact = keyof SeriesFacts | "edge";

function factRows(facts: SeriesFacts, keys: Fact[], t: Translate, language: Language): Row[] {
  return keys.flatMap((key): Row[] => {
    if (key === "edge") return [[t("product.edgeBandingLabel"), t("product.edgeBandingValue")]];
    if (!facts[key]) return [];
    const value =
      key === "color"
        ? localized(facts.color, language)
        : key === "top"
          ? `${facts.top} ${t("common.mm")}`
          : t(`seriesPage.facts.${key}.${facts[key]}`);
    return [[t(`seriesPage.facts.${key}.label`), value]];
  });
}

/** The table on the page of a series, in the order of the printed catalogue. */
export function seriesRows(profile: SeriesProfile, t: Translate, language: Language): Row[] {
  return [
    ...factRows(profile.facts, ["color", "grade"], t, language),
    [t("product.materialLabel"), localized(profile.materials, language)],
    ...factRows(profile.facts, ["top", "finish", "frame", "back", "edge", "hardware", "assembly"], t, language),
    [t("seriesPage.warrantyLabel"), t("seriesPage.warrantyValue", { months: WARRANTY_MONTHS })],
    [t("seriesPage.customLabel"), t("seriesPage.customNote")],
  ];
}

const TABLES: FurnitureTypeId[] = ["desks", "conference-tables"];

/** What the series adds to the facts about one piece: a table has a top and a frame, a cabinet that
 *  opens has hinges and a back. */
export function productFactRows(
  profile: SeriesProfile | undefined,
  type: FurnitureTypeId | undefined,
  opens: boolean,
  t: Translate,
  language: Language
): Row[] {
  const keys: Fact[] =
    type && TABLES.includes(type)
      ? ["top", "finish", "frame", "edge", "assembly"]
      : opens
        ? ["finish", "back", "edge", "hardware", "assembly"]
        : ["finish", "edge", "assembly"];
  return factRows(profile?.facts ?? {}, keys, t, language);
}
