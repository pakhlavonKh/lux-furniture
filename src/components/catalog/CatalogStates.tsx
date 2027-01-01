// src/components/catalog/CatalogStates.tsx — a list while it loads, without connection and empty.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "./catalog.css";

/** Heights of the empty cards: the list is uneven, like furniture. */
const HEIGHTS = [330, 330, 150, 210, 180, 330, 150, 150];

/** Placeholder cards while the catalogue loads, so the layout does not jump. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="models"
      aria-busy="true"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(236px, 45%), 1fr))" }}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="model model--loading" aria-hidden="true">
          <div className="model__stage" style={{ height: HEIGHTS[i % HEIGHTS.length] }}>
            <div className="skeleton" />
          </div>
          <div className="model__caption">
            <div className="model__text" style={{ flex: 1 }}>
              <div className="skeleton skeleton--line" style={{ width: "85%" }} />
              <div className="skeleton skeleton--line" style={{ width: "55%" }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogError({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="mk-state" role="alert">
      <p className="mk-state__text">{t("catalog.loadError")}</p>
      <div className="mk-row">
        <button type="button" className="mk-btn mk-btn--primary" onClick={onRetry}>
          {t("common.retry")}
        </button>
        <a className="mk-btn mk-btn--outline" href={`tel:${SHOP_PHONE}`}>
          {SHOP_PHONE_LABEL}
        </a>
      </div>
    </div>
  );
}

export function CatalogEmpty({ children }: { children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="mk-state">
      <p className="mk-state__text">{t("catalog.noProducts")}</p>
      {children ?? (
        <Link to={CATALOG_PATH} className="mk-btn mk-btn--outline">
          {t("catalog.clearFilters")}
        </Link>
      )}
    </div>
  );
}
