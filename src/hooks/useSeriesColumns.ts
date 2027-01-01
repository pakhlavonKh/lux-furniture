// src/hooks/useSeriesColumns.ts
import { useElementWidth } from "@/hooks/useElementWidth";

/** Narrowest card of a series and the gap between cards, px. */
const COLUMN = 380;
const GAP = 32;

/** Columns of the list and the width of one card. */
export function useSeriesColumns() {
  const [ref, width] = useElementWidth<HTMLDivElement>(1320);
  const columns = Math.max(1, Math.floor((width + GAP) / (COLUMN + GAP)));
  return { ref, columns, room: (width - GAP * (columns - 1)) / columns };
}
