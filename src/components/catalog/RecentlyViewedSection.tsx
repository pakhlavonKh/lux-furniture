// src/components/catalog/RecentlyViewedSection.tsx
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { clearRecentlyViewed, useRecentlyViewed } from "@/lib/recentlyViewed";
import { ProductCard } from "./ProductCard";
import "./catalog.css";

interface RecentlyViewedSectionProps {
  excludeSlug?: string;
  limit?: number;
}

export function RecentlyViewedSection({ excludeSlug, limit = 4 }: RecentlyViewedSectionProps) {
  const { t } = useLanguage();
  const entries = useRecentlyViewed(excludeSlug);
  const { data } = useProducts();
  const { discounts } = useDiscounts();

  const products = useMemo(() => {
    const all = data?.products ?? [];
    if (all.length === 0 || entries.length === 0) return [];
    const bySlug = new Map(all.map((p) => [p.slug, p]));
    return entries
      .map((entry) => bySlug.get(entry.slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, limit);
  }, [data, entries, limit]);

  if (products.length === 0) return null;

  return (
    <section className="mk-section mk-section--surface" aria-label={t("catalog.recentlyViewed")}>
      <div className="mk-container">
        <div className="mk-section__head mk-section__head--row">
          <div>
            <h2 className="mk-h2">{t("catalog.recentlyViewed")}</h2>
          </div>
          <button
            type="button"
            className="mk-btn mk-btn--subtle"
            onClick={() => clearRecentlyViewed()}
          >
            {t("catalog.clearRecent")}
          </button>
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
