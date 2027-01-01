// src/components/home/RoomTiles.tsx — four rooms instead of a list of everything: a picture and a word.
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ROOMS, type Room } from "@/data/rooms";
import { cn } from "@/lib/utils";

/** Two rows: a wide picture next to a tall one, then the other way round. */
const TILES: { id: Room["id"]; wide: boolean }[] = [
  { id: "office", wide: true },
  { id: "meeting", wide: false },
  { id: "bedroom", wide: false },
  { id: "team", wide: true },
];

export function RoomTiles() {
  const { t } = useLanguage();
  return (
    <section className="tiles">
      <h2 className="mk-visually-hidden">{t("nav.rooms")}</h2>
      {TILES.map(({ id, wide }) => {
        const room = ROOMS.find((r) => r.id === id)!;
        return (
          <Link key={id} to={`/rooms#${id}`} viewTransition className={cn("tile", wide && "tile--wide")}>
            <picture>
              {wide && <source media="(min-width: 1001px)" srcSet={room.wide} />}
              <img src={room.tall} alt="" loading="lazy" />
            </picture>
            <h3 className="tile__name">{t(`rooms.${id}.name`)}</h3>
          </Link>
        );
      })}
    </section>
  );
}
