// src/components/catalog/TypeHead.tsx — the head of the page of a type: its room, as wide as the
// window, and the name on the wall.
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { FurnitureType } from "@/data/furnitureTypes";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { typeHeadPhone, typeHeadWide } from "@/lib/typePictures";
import { loadFirst } from "@/lib/utils";
import "./type-tiles.css";

export function TypeHead({ type, title }: { type: FurnitureType; title: string }) {
  const { t } = useLanguage();
  return (
    <section className="type-head" data-pigment={type.pigment}>
      <picture>
        <source media="(max-width: 700px)" srcSet={typeHeadPhone(type.id)} />
        <img src={typeHeadWide(type.id)} alt="" {...loadFirst} />
      </picture>
      <div className="mk-container type-head__text">
        <Link to={CATALOG_PATH} className="type-head__back">
          {t("nav.catalog")}
        </Link>
        <h1 className="mk-h1">{title}</h1>
      </div>
    </section>
  );
}
