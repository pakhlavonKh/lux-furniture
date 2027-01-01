// src/components/catalog/ProductCard.tsx — a model standing on the line of the grid, in the scale of
// its neighbours. "+" puts it into the calculation in the decor chosen on the site.
import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { usePlural } from "@/hooks/usePlural";
import { useSeries } from "@/hooks/useSeries";
import type { Discount, ProductData } from "@/lib/api";
import {
  activeVariants,
  applyDiscount,
  discountFor,
  isInStock,
  nameWithSeries,
  priceRange,
  productName,
  productSeries,
  productSizes,
} from "@/lib/catalog";
import { addToCart, cartLineId, removeFromCart, useCart } from "@/lib/cart";
import { useDecor } from "@/lib/decor";
import { formatPrice } from "@/lib/format";
import { withSoftHyphens } from "@/lib/hyphens";
import { requestItem } from "@/lib/requestItem";
import { dimensionsOf } from "@/lib/shots";
import { ProductPicture } from "./ProductPicture";
import "./catalog.css";

/** "1800 × 420 × 2063". Three numbers of four digits are set narrower to stay on one line. */
const USUAL_LENGTH = 17;

interface ProductCardProps {
  product: ProductData;
  discounts?: Discount[];
  /** Pixels per millimetre, common for the whole list. */
  scale: number;
  /** Height of the place for the picture, px. */
  stage: number;
  /** Width of the place, px: for models without a studio picture. */
  room: number;
  /** Columns of the grid it takes. */
  span?: number;
  /** Why the model does not suit the place given by the customer. */
  misfit?: string;
  priority?: boolean;
}

export function ProductCard({ product, discounts = [], scale, stage, room, span = 1, misfit, priority }: ProductCardProps) {
  const { t, language } = useLanguage();
  const plural = usePlural();
  const { seriesBySlug } = useSeries();
  const decor = useDecor();
  const { items } = useCart();

  const title = nameWithSeries(productName(product, language), seriesBySlug(productSeries(product))?.name ?? "");
  const variant = activeVariants(product)[0];
  const size = dimensionsOf(product, variant?.size);
  const measures = size ? `${size.width} × ${size.depth} × ${size.height}` : "";
  const more = productSizes(product).length - 1;
  const href = `/product/${product.slug}`;

  const { min, max } = priceRange(product);
  const discount = min > 0 ? discountFor(product._id, discounts) : undefined;
  const price = formatPrice(applyDiscount(min, discount?.percentage), language);

  const item = variant && requestItem(product, variant, language, { selection: decor.selection });
  const lineId = item && cartLineId(item);
  const chosen = items.some((i) => i.id === lineId);

  return (
    <article className="model" style={{ gridColumn: span > 1 ? `span ${span}` : undefined }}>
      <Link
        to={href}
        className={misfit ? "model__stage is-misfit" : "model__stage"}
        style={{ height: stage }}
        aria-label={[title, discount && `−${discount.percentage}%`, isInStock(product) && t("product.inStock")]
          .filter(Boolean)
          .join(", ")}
        tabIndex={-1}
      >
        <ProductPicture
          product={product}
          size={variant?.size}
          sku={variant?.sku}
          width={size?.width}
          scale={scale}
          maxWidth={room}
          maxHeight={Math.min(stage - 24, 260)}
          priority={priority}
        />
        {(discount || isInStock(product)) && (
          <span className="model__badges">
            {discount && <span className="mk-badge mk-badge--sale">−{discount.percentage}%</span>}
            {isInStock(product) && <span className="mk-badge mk-badge--success">{t("product.inStock")}</span>}
          </span>
        )}
      </Link>

      <div className="model__caption">
        <div className="model__text">
          <h3 className="model__name">
            <Link to={href} className="mk-tap">
              {withSoftHyphens(title)}
            </Link>
          </h3>
          {measures && (
            <p className="model__size">
              <span className={measures.length > USUAL_LENGTH ? "mk-num is-long" : "mk-num"}>{measures}</span>
              {more > 0 && ` ${plural("card.moreSizes", more)}`}
            </p>
          )}
          <p className={misfit ? "model__note is-misfit" : "model__note"}>
            {misfit ??
              (min <= 0 ? (
                t("common.priceOnRequest")
              ) : (
                <>
                  <b>{max > min ? t("common.priceFrom", { price }) : price}</b>
                  {discount && <s>{formatPrice(min, language)}</s>}
                </>
              ))}
          </p>
        </div>
        {item && lineId && (
          <button
            type="button"
            className="mk-round"
            aria-pressed={chosen}
            aria-label={`${t(chosen ? "card.remove" : "card.add")}: ${title}`}
            title={t(chosen ? "card.remove" : "card.add")}
            onClick={() => (chosen ? removeFromCart(lineId) : addToCart(item))}
          >
            {chosen ? <Check size={22} aria-hidden="true" /> : <Plus size={22} aria-hidden="true" />}
          </button>
        )}
      </div>
    </article>
  );
}
