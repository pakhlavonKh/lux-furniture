// src/lib/format.ts
import type { Language } from "@/contexts/LanguageContext";

/** For dates: toLocaleDateString(DATE_LOCALES[language], …). */
export const DATE_LOCALES: Record<Language, string> = { ru: "ru-RU", uz: "uz-UZ", en: "en-GB" };

const CURRENCY: Record<Language, string> = {
  ru: "сум",
  uz: "so'm",
  en: "UZS",
};

// Spaces as thousands separators are what customers in Uzbekistan expect in all three languages.
const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

/** 4500000 → "4 500 000 сум" / "4 500 000 so'm" / "4 500 000 UZS" */
export function formatPrice(amount: number, language: Language): string {
  // The amount and the currency stay on one line.
  return `${numberFormat.format(Math.round(amount || 0))}\u00a0${CURRENCY[language] ?? CURRENCY.en}`;
}

/** Replaces {name} placeholders: interpolate("от {price}", { price: "1" }) → "от 1". */
export function interpolate(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match
  );
}

const pluralRules: Partial<Record<Language, Intl.PluralRules>> = {};

/** CLDR plural category: ru → one/few/many/other, en/uz → one/other. */
export function pluralCategory(count: number, language: Language): string {
  pluralRules[language] ??= new Intl.PluralRules(language);
  return pluralRules[language]!.select(count);
}
