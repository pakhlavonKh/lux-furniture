// src/components/catalog/TypeCard.tsx — furniture-type tile (catalog menu, catalog page).
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { FurnitureTypeId } from "@/data/furnitureTypes";
import { cn } from "@/lib/utils";
import { FurnitureIcon } from "./FurnitureIcon";
import "./catalog.css";

interface TypeCardProps {
  to: string;
  name: string;
  /** Already formatted, e.g. "61 товар". Omitted while counts are loading. */
  countLabel?: string;
  image?: string;
  icon: FurnitureTypeId | "all";
  variant?: "mega" | "compact";
  active?: boolean;
  onClick?: () => void;
  /** Keep the scroll position (used for filtering on the catalog page). */
  preventScrollReset?: boolean;
}

export function TypeCard({
  to,
  name,
  countLabel,
  image,
  icon,
  variant = "compact",
  active,
  onClick,
  preventScrollReset,
}: TypeCardProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      preventScrollReset={preventScrollReset}
      className={cn("tcard", `tcard--${variant}`, active && "is-active")}
      aria-current={active ? "page" : undefined}
    >
      <span className="tcard__media">
        {image ? (
          <img src={image} alt="" loading="lazy" decoding="async" />
        ) : (
          <FurnitureIcon type={icon} className="tcard__icon" />
        )}
      </span>
      <span className="tcard__name">{name}</span>
      {countLabel && (
        <span className="tcard__count">
          {countLabel}
          {variant === "mega" && <ChevronRight className="tcard__chevron" aria-hidden="true" />}
        </span>
      )}
    </Link>
  );
}
