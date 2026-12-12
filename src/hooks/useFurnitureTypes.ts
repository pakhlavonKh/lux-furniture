// src/hooks/useFurnitureTypes.ts
import { useCallback, useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { furnitureTypes, type FurnitureType } from "@/data/furnitureTypes";
import { pluralCategory } from "@/lib/format";

export interface FurnitureTypeWithCount extends FurnitureType {
  count: number;
}

/** Furniture types that have products, with product counts, plus catalog totals. */
export function useFurnitureTypes(enabled = true) {
  const query = useProducts();
  const products = enabled ? query.data?.products : undefined;

  return useMemo(() => {
    const list = products ?? [];
    const types: FurnitureTypeWithCount[] = furnitureTypes
      .map((type) => ({
        ...type,
        count: list.filter((p) => p.subcategory && type.subcategories.includes(p.subcategory)).length,
      }))
      // While loading show every type; afterwards hide empty ones.
      .filter((type) => !products || type.count > 0);
    const series = new Set(list.flatMap((p) => p.collections ?? []));
    return { types, total: list.length, seriesCount: series.size, isLoading: query.isLoading };
  }, [products, query.isLoading]);
}

/** "61 товар" / "5 товаров" / "61 ta mahsulot" / "61 products". */
export function useCountLabel() {
  const { t, language } = useLanguage();
  return useCallback(
    (count: number) => t(`catalog.countProducts.${pluralCategory(count, language)}`, { count }),
    [t, language]
  );
}
