// src/hooks/useSeriesCount.ts
import { useMemo } from "react";
import { collections } from "@/data/catalogStructure";
import { useProducts } from "@/hooks/useCatalog";

/** How many series there are, before and after the live catalogue has arrived. */
export function useSeriesCount(): number {
  const { data } = useProducts();
  return useMemo(() => {
    if (!data) return collections.length;
    return new Set(data.products.flatMap((p) => p.collections ?? [])).size;
  }, [data]);
}
