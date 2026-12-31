import { useState, useEffect, useCallback, useMemo } from "react";
import { LanguageContext, type TranslateVars } from "./LanguageContextType";
import { interpolate } from "@/lib/format";
import { DEFAULT_LANGUAGE, detectSystemLanguage, parseLanguage } from "@/lib/languageUrl";
import enTranslations from "@/locales/en.json";
import ruTranslations from "@/locales/ru.json";
import uzTranslations from "@/locales/uz.json";

export type Language = "en" | "ru" | "uz";

// Locales are plain nested dictionaries; their shapes differ slightly (a key missing in one
// language is shown in Russian, never as "admin.orders").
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
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      // 1. Explicit ?lang= in URL always takes precedence
      const urlLang = parseLanguage(new URLSearchParams(window.location.search).get("lang"));
      if (urlLang) return urlLang;

      // 2. Respect explicit user switch saved in localStorage
      const source = localStorage.getItem("languageSource");
      const saved = parseLanguage(localStorage.getItem("language"));
      if (saved && source === "manual") return saved;

      // 3. Auto-detect from browser / OS system preferences
      return detectSystemLanguage();
    }
    return DEFAULT_LANGUAGE;
  });

  // Explicit user switch persists manual preference; auto-detected defaults stay dynamic
  const setLanguage = useCallback((nextLang: Language) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("language", nextLang);
      localStorage.setItem("languageSource", "manual");
    }
    setLanguageState(nextLang);
  }, []);

  // Update <html lang="..."> whenever active language changes
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = useCallback(
    (key: string, vars?: TranslateVars): string => {
      const fallback = getNestedTranslation(getTranslations(DEFAULT_LANGUAGE), key, key);
      const text = getNestedTranslation(getTranslations(language), key, fallback);
      return vars ? interpolate(text, vars) : text;
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
