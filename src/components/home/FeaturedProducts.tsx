import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Discount, ProductData } from "@/lib/api";
import { ProductCard } from "@/components/catalog/ProductCard";
import "@/components/catalog/catalog.css";
import "./FeaturedProducts.css";

interface FeaturedProductsProps {
  products: ProductData[];
  discounts?: Discount[];
}

export function FeaturedProducts({ products, discounts }: FeaturedProductsProps) {
  const { t } = useLanguage();
  if (products.length === 0) return null;

  return (
    <section className="featured-products">
      <div className="container-luxury">
        <div className="featured-products__header">
          <div>
            <p className="featured-products__label">{t("featured.title")}</p>
            <h2 className="featured-products__title">{t("featured.subtitle")}</h2>
          </div>

          <Link to="/" className="featured-products__view-all">
            {t("featured.viewAll")}
            <ArrowRight />
          </Link>
        </div>

        <div className="pgrid pgrid--wide">
          {products.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} discounts={discounts} />
          ))}
        </div>
      </div>
    </section>
  );
}
