// src/components/catalog/ProductCard.tsx
// Standardized product card combining original Manaku minimalism with clean IKEA hierarchy.
import { Link } from "react-router-dom";
import type { Discount, ProductData } from "@/lib/api";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  applyDiscount,
  availabilityLabelKey,
  discountFor,
  getCollectionMeta,
  localized,
  priceRange,
  primaryImage,
  productArticleSku,
  productName,
  productSeries,
} from "@/lib/catalog";
import { getAssortmentConfig, getAssortmentGroupForProduct } from "@/data/catalogueConfig";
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
  const assortment = getAssortmentConfig(getAssortmentGroupForProduct(product));
  const categoryLabel = localized(assortment.shortName, language);
  const sku = productArticleSku(product);

  const { min, max } = priceRange(product);
  const discount = min > 0 ? discountFor(product._id, discounts) : undefined;
  const finalPrice = applyDiscount(min, discount?.percentage);
  const priceLabel = formatPrice(finalPrice, language);

  return (
    <Link to={`/product/${product.slug}`} className="pcard">
      <div className="pcard__media">
        <ProductImage
          src={primaryImage(product)}
          alt={name}
          label={seriesName || categoryLabel}
          priority={priority}
        />
        {discount && <span className="pcard__badge">−{discount.percentage}%</span>}
      </div>

      <div className="pcard__body">
        <p className="pcard__series-line">
          {seriesName ? (
            <>
              <strong>{seriesName}</strong>
              <span className="pcard__cat-inline"> · {categoryLabel}</span>
            </>
          ) : (
            <strong>{categoryLabel}</strong>
          )}
        </p>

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

        <p className="pcard__meta">
          <span className="pcard__sku">{t("catalog.skuLabel")}: {sku}</span>
          <span aria-hidden="true"> · </span>
          <span className={product.availability === "in_stock" ? "is-in-stock" : undefined}>
            {t(availabilityLabelKey(product.availability))}
          </span>
        </p>
      </div>
    </Link>
  );
}
