// src/components/scene/Dimension.tsx — a line along a side of a piece and the millimetres on it.
// Decorative: the size is always given in the text next to the drawing.
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface DimensionProps {
  value: number;
  /** Length of the side on the screen, px. */
  length: number;
  vertical?: boolean;
  style?: CSSProperties;
}

export function Dimension({ value, length, vertical, style }: DimensionProps) {
  return (
    <span
      className={cn("dim", vertical ? "dim--up" : "dim--across")}
      aria-hidden="true"
      style={{ ...(vertical ? { height: length } : { width: length }), ...style }}
    >
      <span className="mk-num">{value.toLocaleString("ru-RU")}</span>
    </span>
  );
}
