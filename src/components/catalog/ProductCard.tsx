// src/components/catalog/ProductCard.tsx
// Simplified Woodline/IKEA-inspired card: clean photo, series, title and price.
import { Link } from "react-router-dom";
import type { Discount, ProductData } from "@/lib/api";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  applyDiscount,
  discountFor,
  getCollectionMeta,
  priceRange,
  primaryImage,
  productName,
  productSeries,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import "./catalog.css";

interface ProductCardProps {
  product: ProductData;
  discounts?: Discount[];
  priority?: boolean;
}

export function ProductCard({ product, discounts = [], priority }: ProductCardProps) {
  const { t, language } = useLanguage();
  const name = productName(product, language);
  const seriesMeta = getCollectionMeta(productSeries(product));
  const seriesName = seriesMeta ? t(seriesMeta.nameKey) : "";

  const { min, max } = priceRange(product);
  const discount = min > 0 ? discountFor(product._id, discounts) : undefined;
  const finalPrice = applyDiscount(min, discount?.percentage);
  const priceLabel = formatPrice(finalPrice, language);
  const isInStock = product.availability === "in_stock";

  return (
    <Link to={`/product/${product.slug}`} className="pcard">
      <div className="pcard__media">
        <ProductImage
          src={primaryImage(product)}
          alt={name}
          label={seriesName}
          priority={priority}
        />
        {(discount || isInStock) && (
          <div className="pcard__badges">
            {discount && <span className="pcard__badge">−{discount.percentage}%</span>}
            {isInStock && <span className="pcard__badge pcard__badge--stock">{t("product.inStock")}</span>}
          </div>
        )}
      </div>

      <div className="pcard__body">
        {seriesName && <p className="pcard__series">{seriesName}</p>}
        <h3 className="pcard__title">{name}</h3>

        <p className="pcard__price">
          {min <= 0 ? (
            <span className="pcard__price--request">{t("common.priceOnRequest")}</span>
          ) : (
            <>
              <span className={discount ? "pcard__price--sale" : undefined}>
                {max > min ? t("common.priceFrom", { price: priceLabel }) : priceLabel}
              </span>
              {discount && <s className="pcard__price--old">{formatPrice(min, language)}</s>}
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
