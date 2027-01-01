// src/components/catalog/ModelGrid.tsx — pictures of furniture with a name under each. What is small
// in life is smaller in the picture too, but never lost in its tile.
import { useMemo } from "react";
import { Link, useViewTransitionState } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { Discount, ProductData } from "@/lib/api";
import { activeVariants, applyDiscount, discountFor, isInStock, priceRange } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import type { GridItem } from "@/lib/gridItems";
import { withSoftHyphens } from "@/lib/hyphens";
import { shotBounds, shotOf } from "@/lib/shots";
import { ProductPicture } from "./ProductPicture";
import "./catalog.css";

interface ModelGridProps {
  /** Off on a page that has a stage of its own: a tile opens into the stage of its model. */
  opens?: boolean;
  items: GridItem[];
  discounts?: Discount[];
}

/** How much larger than in life, next to the largest one, a small piece may be drawn. */
const GROWTH = 1.5;

export function ModelGrid({ items, discounts = [], opens = true }: ModelGridProps) {
  const [ref, width] = useElementWidth<HTMLUListElement>(1312);
  const columns = width >= 1180 ? 4 : width >= 700 ? 3 : 2;
  const gap = width >= 700 ? 16 : 10;
  const tile = (width - gap * (columns - 1)) / columns;
  const room = { width: tile * 0.76, height: tile * 0.68 };

  const scale = useMemo(() => {
    const fits = items.flatMap(({ product }) => {
      const [variant] = activeVariants(product);
      const shot = shotOf(product.slug, variant?.size, variant?.sku);
      if (!shot) return [];
      const box = shotBounds(shot, "side");
      return [Math.min(room.width / box.width, room.height / box.height)];
    });
    return fits.length ? Math.min(...fits) * GROWTH : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the room is made of the tile
  }, [items, tile]);

  return (
    <ul ref={ref} className="models" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: `${gap * 2.2}px ${gap}px` }}>
      {items.map((item, index) => (
        <ModelTile
          key={item.key}
          item={item}
          discounts={discounts}
          room={room}
          scale={scale}
          priority={index < columns}
          opens={opens}
        />
      ))}
    </ul>
  );
}

interface ModelTileProps {
  item: GridItem;
  discounts: Discount[];
  room: { width: number; height: number };
  scale?: number;
  priority: boolean;
  opens: boolean;
}

function ModelTile({ item, discounts, room, scale, priority, opens }: ModelTileProps) {
  const { t, language } = useLanguage();
  const { product, name, note, products = [product] } = item;
  const [variant] = activeVariants(product);
  const href = item.href ?? `/product/${product.slug}`;
  const opening = useViewTransitionState(href) && opens;

  // Models without a price are not told about it one by one: the page of the product does.
  const priced = products.flatMap((p) => {
    const { min } = priceRange(p);
    const discount = min > 0 ? discountFor(p._id, discounts) : undefined;
    return min > 0 ? [{ price: applyDiscount(min, discount?.percentage), discount: discount?.percentage ?? 0 }] : [];
  });
  const price = Math.min(...priced.map((p) => p.price));
  const discount = Math.max(0, ...priced.map((p) => p.discount));
  const inStock = products.some((p) => isInStock(p));

  return (
    <li>
      <Link to={href} viewTransition className="model">
        <span className="model__stage" style={{ viewTransitionName: opening ? "stage" : undefined }}>
          <ProductPicture
            product={product}
            size={variant?.size}
            sku={variant?.sku}
            maxWidth={room.width}
            maxHeight={room.height}
            maxScale={scale}
            priority={priority}
          />
          {(discount > 0 || inStock) && (
            <span className="model__badges">
              {discount > 0 && <span className="mk-badge mk-badge--sale">−{discount}%</span>}
              {inStock && <span className="mk-badge mk-badge--success">{t("product.inStock")}</span>}
            </span>
          )}
        </span>
        <span className="model__name">{withSoftHyphens(name)}</span>
        {(note || priced.length > 0) && (
          <span className="model__note">
            {[note, priced.length > 0 && t("common.priceFrom", { price: formatPrice(price, language) })]
              .filter(Boolean)
              .join(", ")}
          </span>
        )}
      </Link>
    </li>
  );
}
