// src/components/home/Discounts.tsx — products with an active discount (managed in the admin panel).
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { discountFor, isPriceOnRequest } from "@/lib/catalog";
import "@/components/catalog/catalog.css";

export function Discounts() {
  const { t } = useLanguage();
  const { discounts } = useDiscounts();
  const { data } = useProducts();

  const products = useMemo(
    () =>
      (data?.products ?? []).filter((p) => !isPriceOnRequest(p) && discountFor(p._id, discounts)).slice(0, 12),
    [data, discounts]
  );

  // No made-up promotions: the block appears only when real discounts exist.
  if (products.length === 0) return null;

  return (
    <section className="discounts-section">
      <div className="container-luxury">
        <h2 className="discounts-title">{t("discounts.discountedProducts")}</h2>
        <div className="hscroll">
          {products.map((product) => (
            <div key={product._id} className="hscroll__item">
              <ProductCard product={product} discounts={discounts} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
