// src/components/catalog/TypeTiles.tsx — the catalogue begins with pictures: every type of furniture in
// a room of its own colour.
import { Link } from "react-router-dom";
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
          <Link to={catalogHref({ type: id })} className="type-tile">
            <img src={typeTile(id)} alt="" loading={index < 8 ? "eager" : "lazy"} width={900} height={900} />
            <span>{t(`furnitureTypes.${id}`)}</span>
          </Link>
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
