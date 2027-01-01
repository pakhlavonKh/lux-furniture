// src/components/layout/CatalogMegaMenu.tsx — opens under the header from "Catalogue": all types of
// furniture as small models in one scale.
import { Link } from "react-router-dom";
import { TypePicture } from "@/components/catalog/TypePicture";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useFurnitureTypes } from "@/hooks/useFurnitureTypes";
import { usePlural } from "@/hooks/usePlural";
import { CATALOG_PATH, catalogHref } from "@/lib/catalogUrl";

interface CatalogMegaMenuProps {
  onClose: () => void;
  onPointerEnter: () => void;
}

export function CatalogMegaMenu({ onClose, onPointerEnter }: CatalogMegaMenuProps) {
  const { t } = useLanguage();
  const plural = usePlural();
  const { types, isLoading } = useFurnitureTypes();

  return (
    <div id="catalog-menu" className="mega" onMouseEnter={onPointerEnter}>
      <div className="mk-container">
        <ul className="mega__grid">
          {types.map((type) => (
            <li key={type.id}>
              <Link to={catalogHref({ type: type.id })} className="mega__type" onClick={onClose}>
                <span className="mega__pic">
                  <TypePicture type={type.id} scale={0.031} />
                </span>
                <span>
                  {t(`furnitureTypes.${type.id}`)}
                  {!isLoading && <span className="mega__count">{plural("home.models", type.count)}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mega__footer">
          <Link to={CATALOG_PATH} className="mk-link" onClick={onClose}>
            {t("nav.wholeCatalog")}
          </Link>
          <Link to="/series" className="mk-link" onClick={onClose}>
            {t("nav.allSeries")}
          </Link>
          <Link to={catalogHref({ discounted: true })} className="mk-link" onClick={onClose}>
            {t("discounts.discountedProducts")}
          </Link>
        </div>
      </div>
    </div>
  );
}
