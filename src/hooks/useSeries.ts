// src/hooks/useSeries.ts
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getAllCollections, type Collection } from "@/lib/api";
import type { Language } from "@/contexts/LanguageContext";
import { mergeSeries, type Series } from "@/lib/series";

// Every product card asks for its series: the merged list is built once per answer and language.
const cache = new WeakMap<Collection[], Map<Language, Series[]>>();
const NONE: Collection[] = [];

function cachedSeries(records: Collection[], language: Language): Series[] {
  const byLanguage = cache.get(records) ?? new Map<Language, Series[]>();
  cache.set(records, byLanguage);
  const series = byLanguage.get(language) ?? mergeSeries(records, language);
  byLanguage.set(language, series);
  return series;
}

/** Active series in catalogue order, and a lookup by the address of the series page. */
export function useSeries() {
  const { language } = useLanguage();
  const { data, isPending } = useQuery({
    queryKey: ["catalog", "series"],
    queryFn: () => getAllCollections(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return useMemo(() => {
    const series = cachedSeries(data ?? NONE, language);
    return {
      series,
      seriesBySlug: (slug?: string) => series.find((s) => s.slug === slug),
      /** Series added in the admin panel are not known yet. */
      isLoading: isPending,
    };
  }, [data, isPending, language]);
}
