// src/components/scene/BigNumber.tsx — millimetres written across the whole width (or height) of the
// piece, above its dimension line. Decorative: the size is always given in the text next to it.
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { fitNumber, NUMBER_FONT } from "@/lib/fitNumber";
import { cn } from "@/lib/utils";

interface BigNumberProps {
  value: number;
  /** Length of the measured side on the screen, px. */
  length: number;
  /** Height of the digits' line, px. */
  size: number;
  vertical?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Digits are 0.78 em high with their line. */
const LINE = 0.78;

export function BigNumber({ value, length, size, vertical, className, style }: BigNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    fitNumber(ref.current, length);
  }, [value, length, size]);

  // The first measure may happen before the typeface has arrived.
  useLayoutEffect(() => {
    let active = true;
    const again = () => active && fitNumber(ref.current, length);
    document.fonts?.load(`700 100px '${NUMBER_FONT}'`).then(again, () => {});
    return () => {
      active = false;
    };
  }, [length]);

  return (
    <span
      className={cn("bignum", vertical && "bignum--vertical", className)}
      aria-hidden="true"
      style={{ ...(vertical ? { width: size, height: length } : { width: length, height: size }), ...style }}
    >
      <span className="bignum__turn">
        <span ref={ref} className="bignum__digits" style={{ fontSize: size / LINE, lineHeight: `${size}px` }}>
          {value}
        </span>
      </span>
    </span>
  );
}
