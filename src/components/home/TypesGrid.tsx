// src/components/home/TypesGrid.tsx — all types of furniture in one scale, with how many models there
// are and how large they get.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { TypePicture } from "@/components/catalog/TypePicture";
import { useLanguage } from "@/contexts/useLanguageHook";
import { furnitureTypes, type FurnitureType } from "@/data/furnitureTypes";
import { useProducts } from "@/hooks/useCatalog";
import { usePlural } from "@/hooks/usePlural";
import type { ProductData } from "@/lib/api";
import { activeVariants } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalogUrl";
import { dimensionsOf } from "@/lib/shots";

const SCALE = 0.098;
/** The catalogue bundled with the site: shown until the live one has arrived. */
const BUNDLED_MODELS = 297;

export function TypesGrid() {
  const { t } = useLanguage();
  const plural = usePlural();
  const { data } = useProducts();
  const products = useMemo(() => data?.products ?? [], [data]);

  const types = useMemo(
    () =>
      furnitureTypes
        .map((type) => ({ type, products: products.filter((p) => type.subcategories.includes(p.subcategory || "")) }))
        .filter((item) => !data || item.products.length > 0),
    [products, data]
  );

  const range = (type: FurnitureType, list: ProductData[]): string => {
    if (type.id === "sets") {
      const series = new Set(list.flatMap((p) => p.collections ?? [])).size;
      return series ? plural("home.inSeries", series) : "";
    }
    if (!type.range) return t(`home.typeNotes.${type.id}`);
    const sizes = list.flatMap((p) => activeVariants(p).map((v) => dimensionsOf(p, v.size))).filter(Boolean);
    const side = sizes.map((s) => (type.range === "width" || type.range === "length" ? s!.width : s!.height));
    if (side.length === 0) return "";
    return t(`home.range.${type.range}`, { from: Math.min(...side), to: Math.max(...side) });
  };

  return (
    <section className="mk-container mk-section home-types">
      <h2 className="mk-h2">
        {plural("home.models", data ? products.length : BUNDLED_MODELS)}, {plural("home.types", types.length)}
      </h2>
      <ul className="home-types__grid">
        {types.map(({ type, products: list }) => (
          <li key={type.id}>
            <Link to={catalogHref({ type: type.id })} className="home-type">
              <span className="home-type__pic">
                <TypePicture type={type.id} scale={SCALE} />
              </span>
              <span className="home-type__name">
                <b>{t(`furnitureTypes.${type.id}`)}</b>
                {data && <span className="mk-num">{list.length}</span>}
              </span>
              <span className="home-type__range">{data ? range(type, list) : "\u00a0"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
