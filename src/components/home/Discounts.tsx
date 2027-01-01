// src/components/home/Discounts.tsx — discounted models. Without any there is no section.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { discountFor, isPriceOnRequest, productSeries } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalogUrl";
import { modelItem } from "@/lib/gridItems";

const SHOWN = 8;

export function Discounts() {
  const { t, language } = useLanguage();
  const { seriesBySlug } = useSeries();
  const { discounts } = useDiscounts();
  const { data } = useProducts();

  const products = useMemo(
    () => (data?.products ?? []).filter((p) => !isPriceOnRequest(p) && discountFor(p._id, discounts)),
    [data, discounts]
  );
  if (products.length === 0) return null;

  return (
    <section className="mk-container mk-section" aria-labelledby="discounts-title">
      <div className="mk-section__head">
        <h2 id="discounts-title" className="mk-h2">
          {t("discounts.discountedProducts")}
        </h2>
        {products.length > SHOWN && (
          <Link to={catalogHref({ discounted: true })} className="mk-link">
            {t("discounts.viewAll")}
          </Link>
        )}
      </div>
      <ModelGrid
        items={products.slice(0, SHOWN).map((p) => modelItem(p, language, seriesBySlug(productSeries(p))?.name))}
        discounts={discounts}
      />
    </section>
  );
}
