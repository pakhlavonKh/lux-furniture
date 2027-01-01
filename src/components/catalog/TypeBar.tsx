// src/components/catalog/TypeBar.tsx — all types of furniture as small models on one line and in one
// scale. The current one is underlined.
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { FurnitureTypeId } from "@/data/furnitureTypes";
import { typeWidth } from "@/data/typeSheet";
import { TypePicture } from "./TypePicture";
import "./type-bar.css";

const SCALE = 0.046;

export interface TypeBarItem {
  id: FurnitureTypeId;
  href: string;
  count?: number;
}

interface TypeBarProps {
  items: TypeBarItem[];
  active?: FurnitureTypeId;
  /** Address of the list without a type. */
  allHref: string;
  onPick?: () => void;
}

export function TypeBar({ items, active, allHref, onPick }: TypeBarProps) {
  const { t } = useLanguage();
  const rail = useRef<HTMLElement>(null);

  // The chosen type is on the screen even when it is the last in the row.
  useEffect(() => {
    const node = rail.current;
    const current = node?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!node || !current) return;
    const { offsetLeft, offsetWidth } = current;
    if (offsetLeft < node.scrollLeft || offsetLeft + offsetWidth > node.scrollLeft + node.clientWidth) {
      node.scrollLeft = Math.max(0, offsetLeft - 40);
    }
  }, [active]);

  return (
    <nav ref={rail} className="type-bar rail" aria-label={t("catalog.typesLabel")}>
      <ul className="type-bar__list">
        <li>
          <Link
            to={allHref}
            preventScrollReset
            onClick={onPick}
            className="type-bar__item type-bar__item--all"
            aria-current={active ? undefined : "page"}
          >
            {t("catalog.allTypes")}
          </Link>
        </li>
        {items.map(({ id, href, count }) => (
          <li key={id}>
            <Link
              to={href}
              preventScrollReset
              onClick={onPick}
              className="type-bar__item"
              style={{ minWidth: Math.max(104, typeWidth(id) * SCALE + 8) }}
              aria-current={active === id ? "page" : undefined}
            >
              <span className="type-bar__pic">
                <TypePicture type={id} scale={SCALE} />
              </span>
              <span className="type-bar__name">
                {t(`furnitureTypes.${id}`)} {count !== undefined && <span className="mk-num">{count}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
