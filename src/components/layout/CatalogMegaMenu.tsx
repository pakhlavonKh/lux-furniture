// src/components/layout/CatalogMegaMenu.tsx
// Panel under the header that opens when the pointer (or keyboard focus) is on
// "Catalog": furniture types with a photo, name and product count.
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCountLabel, useFurnitureTypes } from "@/hooks/useFurnitureTypes";
import { TypeCard } from "@/components/catalog/TypeCard";
import "./mega-menu.css";

interface CatalogMegaMenuProps {
  open: boolean;
  onClose: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

export function CatalogMegaMenu({ open, onClose, onPointerEnter, onPointerLeave }: CatalogMegaMenuProps) {
  const { t } = useLanguage();
  const countLabel = useCountLabel();
  // Products are only requested once the menu has been opened.
  const { types, total, seriesCount, isLoading } = useFurnitureTypes(open);

  if (!open) return null;

  return (
    <div
      id="catalog-mega-menu"
      className="mega"
      onMouseEnter={onPointerEnter}
      onMouseLeave={onPointerLeave}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="container-luxury">
        <div className="mega__grid">
          {types.map((type) => (
            <TypeCard
              key={type.id}
              variant="mega"
              to={`/?type=${type.id}`}
              name={t(`furnitureTypes.${type.id}`)}
              countLabel={isLoading ? undefined : countLabel(type.count)}
              image={type.image}
              icon={type.id}
              onClick={onClose}
            />
          ))}
        </div>

        <div className="mega__footer">
          <p className="mega__summary">
            {!isLoading &&
              total > 0 &&
              t("megaMenu.summary", { products: countLabel(total), series: seriesCount })}
          </p>
          <div className="mega__actions">
            <Link to="/collections" className="mega__link" onClick={onClose}>
              {t("megaMenu.allCollections")}
            </Link>
            <Link to="/" className="mega__cta" onClick={onClose}>
              {t("megaMenu.goToCatalog")}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
