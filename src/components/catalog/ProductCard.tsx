// src/components/catalog/ProductCard.tsx
// Catalogue card: rounded tile, square photo on white, series in brand-teal caps, name,
// product type, price (old price struck through) and an arrow disc that fills on hover.
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Discount, ProductData } from "@/lib/api";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getProductTypeForSubcategory } from "@/data/catalogueConfig";
import {
  applyDiscount,
  discountFor,
  getCollectionMeta,
  localized,
  priceRange,
  primaryImage,
  productName,
  productSeries,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { typeOfSubcategory } from "@/data/furnitureTypes";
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
  const productType = getProductTypeForSubcategory(product.subcategory || "");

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
          icon={typeOfSubcategory(product.subcategory)?.id}
        />
        {(discount || isInStock) && (
          <div className="pcard__badges">
            {discount && <span className="pcard__badge">−{discount.percentage}%</span>}
            {isInStock && <span className="pcard__badge pcard__badge--stock">{t("product.inStock")}</span>}
          </div>
        )}
      </div>

      <div className="pcard__body">
        <div className="pcard__head">
          {seriesName && <p className="pcard__series">{seriesName}</p>}
          <h3 className="pcard__title">{name}</h3>
        </div>

        <div className="pcard__foot">
          {productType && <p className="pcard__type">{localized(productType.name, language)}</p>}
          <div className="pcard__price-row">
            <p className="pcard__price">
              {min <= 0 ? (
                <span className="pcard__price--request">{t("common.priceOnRequest")}</span>
              ) : (
                <>
                  <span>{max > min ? t("common.priceFrom", { price: priceLabel }) : priceLabel}</span>
                  {discount && <s className="pcard__price--old">{formatPrice(min, language)}</s>}
                </>
              )}
            </p>
            <span className="pcard__go" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
