// src/components/home/Rooms.tsx — a furnished room as a whole. The button puts all of its models into
// the calculation.
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/common/ScrollArea";
import { BigNumber } from "@/components/scene/BigNumber";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ROOMS, type Room } from "@/data/rooms";
import { useProducts } from "@/hooks/useCatalog";
import { useElementWidth } from "@/hooks/useElementWidth";
import { activeVariants } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { decorById } from "@/lib/decor";
import { requestItem } from "@/lib/requestItem";

/** The widest picture and the lowest edge of all: the rooms keep one scale and one floor. */
const WIDEST = Math.max(...ROOMS.map((room) => room.width));
const LOWEST = Math.min(...ROOMS.map((room) => room.bottom));
const STAGE = 2700;
const NUMBER_ABOVE = 24;

/** The room in its colours with the measured piece, a line about it and the button. */
export function RoomScene({ room, children }: { room: Room; children?: ReactNode }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { data } = useProducts();
  const [stage, stageWidth] = useElementWidth<HTMLDivElement>(1440);

  const { scene, ink, selection } = decorById(room.decor);
  const phone = stageWidth < 700;
  const scale = phone ? 0.165 : Math.min((stageWidth - 60) / WIDEST, 0.21);
  const width = room.width * scale;
  const left = phone ? 0 : (stageWidth - width) / 2;

  const { measured } = room;
  const length = measured.width * scale;
  const digits = Math.max(78, Math.min(140, length / 4.6));
  const line = (measured.top - LOWEST) * scale + 6;
  // On the home page all rooms have one height, so that nothing jumps when another one is chosen.
  const height = Math.max((children || phone ? room.height : STAGE) * scale, line + NUMBER_ABOVE + digits + 4);

  const requestRoom = () => {
    for (const piece of room.pieces) {
      const product = data?.products.find((p) => p.slug === piece.slug);
      const variants = product ? activeVariants(product) : [];
      const variant = variants.find((v) => v.size === piece.size) ?? variants[0];
      if (product && variant) addToCart(requestItem(product, variant, language, { selection }), piece.quantity);
    }
    navigate("/cart");
  };

  return (
    <>
      <ScrollArea areaRef={stage} label={t(`rooms.${room.id}.name`)} className="rooms__stage">
        <div style={{ position: "relative", width: phone ? width : stageWidth, height }}>
          <BigNumber
            value={measured.width}
            length={length}
            size={digits}
            style={{ left: left + (measured.from - room.left) * scale, bottom: line + NUMBER_ABOVE }}
          />
          <span
            className="rooms__line"
            style={{ left: left + (measured.from - room.left) * scale, bottom: line, width: length }}
          />
          <img
            key={room.id}
            src={room.image}
            alt={t("home.roomAlt", { room: t(`rooms.${room.id}.name`) })}
            loading="lazy"
            className="rooms__picture"
            style={{ left, bottom: (room.bottom - LOWEST) * scale, width, height: room.height * scale }}
          />
        </div>
      </ScrollArea>

      <div className="mk-container rooms__foot">
        <div className="rooms__text">
          <p>{t(`rooms.${room.id}.text`)}</p>
          {children}
        </div>
        <button
          type="button"
          className="mk-btn rooms__request"
          style={{ background: ink, color: scene }}
          disabled={!data}
          onClick={requestRoom}
        >
          {t("home.requestRoom")}
        </button>
      </div>
    </>
  );
}

export function Rooms() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const room = ROOMS[index];
  const { scene, ink } = decorById(room.decor);

  return (
    <section id="rooms" className="rooms" style={{ background: scene, color: ink }}>
      <div className="mk-container mk-section__head rooms__head">
        <h2 className="mk-h2">{t("home.roomsTitle")}</h2>
        <div className="mk-chips" role="group" aria-label={t("home.roomLabel")}>
          {ROOMS.map((r, i) => (
            <button
              key={r.id}
              type="button"
              className="mk-chip rooms__chip"
              aria-pressed={i === index}
              style={i === index ? { background: ink, color: scene, borderColor: ink } : { borderColor: ink }}
              onClick={() => setIndex(i)}
            >
              {t(`rooms.${r.id}.name`)}
            </button>
          ))}
        </div>
      </div>
      <RoomScene room={room} />
    </section>
  );
}
