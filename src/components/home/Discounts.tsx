// src/components/home/Discounts.tsx — Discounted products shelf placed right after Furniture Series.
import { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight, Phone, Tag } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { discountFor, isPriceOnRequest } from "@/lib/catalog";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "@/components/catalog/catalog.css";

interface DiscountsProps {
  onShowAll?: () => void;
}

export function Discounts({ onShowAll }: DiscountsProps) {
  const { t } = useLanguage();
  const { discounts } = useDiscounts();
  const { data } = useProducts();
  const railRef = useRef<HTMLDivElement>(null);

  const products = useMemo(
    () =>
      (data?.products ?? [])
        .filter((p) => !isPriceOnRequest(p) && discountFor(p._id, discounts))
        .slice(0, 12),
    [data, discounts]
  );

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section className="ik-shelf" aria-labelledby="discounts-shelf-heading">
      <div className="ik-shelf__head">
        <div className="ik-shelf__heading">
          <p className="mk-kicker mk-kicker--accent">{t("mh.kicker.discounts")}</p>
          <div className="ik-shelf__title-row">
            <h2 id="discounts-shelf-heading" className="ik-shelf__title">
              {t("discounts.discountedProducts")}
            </h2>
            {products.length > 0 && onShowAll && (
              <button type="button" className="ik-shelf__action" onClick={onShowAll}>
                {t("discounts.viewAll")}
              </button>
            )}
          </div>
        </div>

        {products.length > 0 && (
          <div className="ik-rail-arrows">
            <button
              type="button"
              className="ik-arrow-btn"
              onClick={() => scrollRail(-1)}
              aria-label={t("mh.rail.prev")}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ik-arrow-btn"
              onClick={() => scrollRail(1)}
              aria-label={t("mh.rail.next")}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {products.length > 0 ? (
        <div ref={railRef} className="ik-discounts-rail">
          {products.map((product) => (
            <div key={product._id || product.slug} className="ik-discounts-rail__item">
              <ProductCard product={product} discounts={discounts} />
            </div>
          ))}
        </div>
      ) : (
        <div className="ik-discounts-empty">
          <div className="ik-discounts-empty__text">
            <span className="ik-discounts-empty__icon" aria-hidden="true">
              <Tag size={18} />
            </span>
            <span>{t("discounts.emptyNotice")}</span>
          </div>
          <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--white">
            <Phone size={15} aria-hidden="true" />
            <span>{SHOP_PHONE_LABEL}</span>
          </a>
        </div>
      )}
    </section>
  );
}
