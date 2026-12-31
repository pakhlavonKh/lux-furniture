// src/lib/languageUrl.ts — System language auto-detection and URL query parameter helpers.
import type { Language } from "@/contexts/LanguageContext";

export const SUPPORTED_LANGUAGES: readonly Language[] = ["ru", "uz", "en"] as const;

export function parseLanguage(raw: string | null | undefined): Language | null {
  if (!raw) return null;
  const norm = raw.trim().toLowerCase();
  if (norm === "ru" || norm.startsWith("ru-")) return "ru";
  if (norm === "uz" || norm.startsWith("uz-")) return "uz";
  if (norm === "en" || norm.startsWith("en-")) return "en";
  return null;
}

/** For visitors whose language the site does not have: product names exist in Russian first. */
export const DEFAULT_LANGUAGE: Language = "ru";

/** Detect preferred language from browser/OS language settings in priority order. */
export function detectSystemLanguage(): Language {
  if (typeof navigator === "undefined") return DEFAULT_LANGUAGE;

  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    for (const entry of navigator.languages) {
      if (entry) candidates.push(entry);
    }
  }
  if (navigator.language) candidates.push(navigator.language);

  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) candidates.push(intlLocale);
  } catch {
    // Ignore Intl lookup errors
  }

  for (const tag of candidates) {
    const parsed = parseLanguage(tag);
    if (parsed) return parsed;
  }

  return DEFAULT_LANGUAGE;
}

/** Ensure ?lang=<language> is always placed at the very end of the query string. */
export function withLangAtEnd(search: string, language: Language): string {
  const sp = new URLSearchParams(search);
  sp.delete("lang");
  sp.set("lang", language);
  return sp.toString();
}
