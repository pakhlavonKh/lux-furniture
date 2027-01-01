// src/components/catalog/TypeTiles.tsx — the catalogue begins with pictures: every type of furniture in
// a room of its own colour.
import { Link, useViewTransitionState } from "react-router-dom";
import wallPicture from "@/assets/rooms/type-wall.webp";
import { useLanguage } from "@/contexts/useLanguageHook";
import { furnitureTypes, typeById, type FurnitureType, type FurnitureTypeId } from "@/data/furnitureTypes";
import { catalogHref } from "@/lib/catalogUrl";
import { typeTile } from "@/lib/typePictures";
import "./type-tiles.css";

/** What people come for stands first. */
const ORDER: FurnitureTypeId[] = [
  "desks",
  "document-cabinets",
  "conference-tables",
  "mobile-pedestals",
  "sets",
  "reception",
  "coffee-tables",
  "beds",
  "side-cabinets",
  "wardrobes",
  "credenzas",
  "chests",
  "partitions",
  "kitchen",
  "accessories",
];

/** The last tile opens the wall the customer pulls. */
const FITTED: FurnitureTypeId = "document-cabinets";
const wall = typeById(FITTED)!.place!;

export function TypeTiles({ known }: { known?: Set<string> }) {
  const { t } = useLanguage();
  const types = ORDER.flatMap((id) => furnitureTypes.find((type) => type.id === id && (!known || known.has(id))) ?? []);
  return (
    <ul className="type-tiles">
      {types.map((type, index) => (
        <li key={type.id}>
          <TypeTile type={type} eager={index < 8} />
        </li>
      ))}
      <li className="type-tiles__wall">
        <Link to={`${catalogHref({ type: FITTED })}?w=${wall.width}&h=${wall.height}`} className="type-tile">
          <img src={wallPicture} alt="" loading="lazy" width={900} height={900} />
          <span>{t("wall.title")}</span>
        </Link>
      </li>
    </ul>
  );
}

/** The tile opens into the head of its page. */
function TypeTile({ type, eager }: { type: FurnitureType; eager?: boolean }) {
  const { t } = useLanguage();
  const href = catalogHref({ type: type.id });
  const opening = useViewTransitionState(href);
  return (
    <Link
      to={href}
      viewTransition
      className="type-tile"
      data-pigment={type.pigment}
      style={{ viewTransitionName: opening ? "head" : undefined }}
    >
      <img src={typeTile(type.id)} alt="" loading={eager ? "eager" : "lazy"} width={900} height={900} />
      <span>{t(`furnitureTypes.${type.id}`)}</span>
    </Link>
  );
}
