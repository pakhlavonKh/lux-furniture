// src/hooks/usePlural.ts — "1 шкаф", "2 шкафа", "5 шкафов" / "1 ta shkaf" / "1 cabinet", "2 cabinets".
import { useCallback } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { pluralCategory } from "@/lib/format";

/** The locale keeps the forms under the key: { one, few, many, other }. */
export function usePlural() {
  const { t, language } = useLanguage();
  return useCallback(
    (key: string, count: number) => t(`${key}.${pluralCategory(count, language)}`, { count }),
    [t, language]
  );
}
