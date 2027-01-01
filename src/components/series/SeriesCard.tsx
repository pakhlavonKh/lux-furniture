// src/components/series/SeriesCard.tsx — a series in the list: a few of its models on one floor. All
// cards have one scale, so the series can be compared.
import { Link } from "react-router-dom";
import { ShotImage } from "@/components/scene/ShotImage";
import { useLanguage } from "@/contexts/useLanguageHook";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import { usePlural } from "@/hooks/usePlural";
import type { ProductData } from "@/lib/api";
import { useDecor } from "@/lib/decor";
import { lineupOf } from "@/lib/lineup";
import type { Series } from "@/lib/series";
import "./series.css";

const GAP = 16;

/** One model of each type first, then the rest, while they fit into the card. */
function chosenPieces(products: ProductData[], scale: number, room: number) {
  const all = lineupOf(products, 60);
  const seen = new Set<string>();
  const firsts = all.filter(({ product }) => {
    const type = typeOfSubcategory(product.subcategory)?.id ?? "";
    if (seen.has(type)) return false;
    seen.add(type);
    return true;
  });
  const picked = new Set<string>();
  let used = 0;
  for (const { product, size } of [...firsts, ...all]) {
    const width = size.width * scale + GAP;
    if (picked.has(product.slug) || used + width > room + GAP) continue;
    picked.add(product.slug);
    used += width;
  }
  return all.filter(({ product }) => picked.has(product.slug));
}

interface SeriesCardProps {
  series: Series;
  products: ProductData[];
  /** Width of the card, px, and pixels per millimetre. */
  room: number;
  scale: number;
  kind?: string;
}

export function SeriesCard({ series, products, room, scale, kind }: SeriesCardProps) {
  const { t } = useLanguage();
  const plural = usePlural();
  const decor = useDecor();
  const pieces = chosenPieces(products, scale, room);

  return (
    <Link to={`/series/${series.slug}`} className="series-card">
      <span className="series-card__stage">
        {series.photo ? (
          <img src={series.photo} alt="" loading="lazy" className="series-card__photo" />
        ) : (
          pieces.map(({ product, shot, size }) => (
            <ShotImage key={product.slug} shot={shot} decor={decor.id} scale={scale} width={size.width} />
          ))
        )}
      </span>
      <span className="series-card__name">{series.name}</span>
      <span className="mk-muted">
        {[kind, plural("home.models", products.length)].filter(Boolean).join(", ")}
      </span>
      <span className="mk-visually-hidden">{t("catalog.openSeries")}</span>
    </Link>
  );
}
