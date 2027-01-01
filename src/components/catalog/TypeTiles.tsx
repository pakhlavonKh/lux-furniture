// src/components/catalog/TypeTiles.tsx — the catalogue begins with pictures: every type of furniture in
// a room of its own colour.
import { Link, useViewTransitionState } from "react-router-dom";
import wallPicture from "@/assets/rooms/type-wall.webp";
import { useLanguage } from "@/contexts/useLanguageHook";
import { furnitureTypes, typeById, type FurnitureTypeId } from "@/data/furnitureTypes";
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
  return (
    <ul className="type-tiles">
      {ORDER.filter((id) => furnitureTypes.some((type) => type.id === id) && (!known || known.has(id))).map((id, index) => (
        <li key={id}>
          <TypeTile href={catalogHref({ type: id })} picture={typeTile(id)} name={t(`furnitureTypes.${id}`)} eager={index < 8} />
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

interface TypeTileProps {
  href: string;
  picture: string;
  name: string;
  eager?: boolean;
}

/** The tile opens into the head of its page. */
function TypeTile({ href, picture, name, eager }: TypeTileProps) {
  const opening = useViewTransitionState(href);
  return (
    <Link to={href} viewTransition className="type-tile" style={{ viewTransitionName: opening ? "head" : undefined }}>
      <img src={picture} alt="" loading={eager ? "eager" : "lazy"} width={900} height={900} />
      <span>{name}</span>
    </Link>
  );
}
