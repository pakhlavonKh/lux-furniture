import { useState, useEffect, useCallback, useMemo } from "react";
import { LanguageContext, type TranslateVars } from "./LanguageContextType";
import { interpolate } from "@/lib/format";
import enTranslations from "@/locales/en.json";
import ruTranslations from "@/locales/ru.json";
import uzTranslations from "@/locales/uz.json";

export type Language = "en" | "ru" | "uz";

// Locales are plain nested dictionaries; their shapes differ slightly (keys still
// missing in some languages fall back to the key itself).
type TranslationsType = Record<string, unknown>;

const translations: Record<Language, TranslationsType> = {
  en: enTranslations as TranslationsType,
  ru: ruTranslations as TranslationsType,
  uz: uzTranslations as TranslationsType,
};

export function getTranslations(language: Language): TranslationsType {
  return translations[language] || translations.en;
}

export function getNestedTranslation(
  translations: TranslationsType,
  key: string,
  defaultValue: string = key
): string {
  const keys = key.split(".");
  let value: unknown = translations;

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return defaultValue;
    }
  }

  return typeof value === "string" ? value : defaultValue;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    // Get language from localStorage, browser language, or default to "en"
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language");
      if (saved === "en" || saved === "ru" || saved === "uz") return saved;

      // Auto-detect from browser language with Uzbek priority
      const browserLang = navigator.language.toLowerCase();
      
      // Priority order: uz (Uzbek) > ru (Russian) > en (English)
      if (browserLang.startsWith("uz")) return "uz";
      if (browserLang.startsWith("ru")) return "ru";
      if (browserLang.startsWith("en")) return "en";
      
      // Default to English if no match
      return "en";
    }
    return "en";
  });

  // Save language to localStorage and update HTML lang attribute whenever it changes
  useEffect(() => {
    localStorage.setItem("language", language);
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = useCallback(
    (key: string, vars?: TranslateVars): string => {
      const text = getNestedTranslation(getTranslations(language), key, key);
      return vars ? interpolate(text, vars) : text;
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
