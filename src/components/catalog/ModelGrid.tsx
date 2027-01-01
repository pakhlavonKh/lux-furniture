// src/components/catalog/ModelGrid.tsx — cards of models in one scale. The scale is chosen for the
// whole list, a long table takes as many columns as it needs.
import { useMemo, type ReactNode } from "react";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { Discount, ProductData } from "@/lib/api";
import { AIR, gridScale, measure } from "@/lib/gridScale";
import { ProductCard } from "./ProductCard";
import "./catalog.css";

interface ModelGridProps {
  /** The whole list: the scale must not change when more of it is shown. */
  products: ProductData[];
  /** How many of them are on the page; all by default. */
  shown?: number;
  discounts?: Discount[];
  misfit?: (product: ProductData) => string | undefined;
  /** Common scale of several lists. */
  scale?: number;
  after?: ReactNode;
}

export function ModelGrid({ products, shown = products.length, discounts, misfit, scale: common, after }: ModelGridProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(1200);
  const { columns, column, scale: own } = useMemo(() => gridScale(products, width), [products, width]);
  const scale = common ?? own;
  const measured = useMemo(() => products.slice(0, shown).map(measure), [products, shown]);

  return (
    <div ref={ref} className="models" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {measured.map(({ product, width: mm, height }, index) => {
        const span = Math.min(columns, Math.max(1, Math.ceil((mm * scale + AIR * 0.6) / column)));
        return (
          <ProductCard
            key={product._id || product.slug}
            product={product}
            discounts={discounts}
            scale={scale}
            stage={Math.round((height ? height * scale : 180) + 44)}
            room={column * span - AIR}
            span={span}
            misfit={misfit?.(product)}
            priority={index < columns}
          />
        );
      })}
      {after}
    </div>
  );
}
