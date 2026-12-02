// src/components/catalog/CatalogStates.tsx
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PackageSearch, Phone, WifiOff } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "./catalog.css";

/** Placeholder cards while the catalog loads, so the layout does not jump. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="pgrid pgrid--wide" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="pcard pcard--skeleton" aria-hidden="true">
          <div className="pcard__media skeleton" />
          <div className="pcard__body">
            <div className="skeleton skeleton--line" style={{ width: "40%" }} />
            <div className="skeleton skeleton--line" style={{ width: "85%" }} />
            <div className="skeleton skeleton--line" style={{ width: "55%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogError({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="cstate" role="alert">
      <WifiOff className="cstate__icon" aria-hidden="true" />
      <p className="cstate__text">{t("catalog.loadError")}</p>
      <div className="cstate__actions">
        <button type="button" className="btn-luxury" onClick={onRetry}>
          {t("common.retry")}
        </button>
        <a className="btn-outline-luxury" href={`tel:${SHOP_PHONE}`}>
          <Phone className="w-4 h-4" aria-hidden="true" /> {SHOP_PHONE_LABEL}
        </a>
      </div>
    </div>
  );
}

export function CatalogEmpty({ children }: { children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="cstate">
      <PackageSearch className="cstate__icon" aria-hidden="true" />
      <p className="cstate__text">{t("catalog.noProducts")}</p>
      {children ?? (
        <Link to="/" className="btn-outline-luxury">
          {t("catalog.clearFilters")}
        </Link>
      )}
    </div>
  );
}
