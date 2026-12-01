import { createContext } from "react";

export type TranslateVars = Record<string, string | number>;

export interface LanguageContextType {
  language: "en" | "ru" | "uz";
  setLanguage: (lang: "en" | "ru" | "uz") => void;
  /** Returns the translation for `key` (or the key itself when missing); `{name}` placeholders are filled from `vars`. */
  t: (key: string, vars?: TranslateVars) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
