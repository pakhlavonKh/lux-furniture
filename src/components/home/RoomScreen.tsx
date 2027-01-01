// src/components/home/RoomScreen.tsx — a furnished room as wide as the window. A dot on a piece opens
// the model, the button puts the whole room into the calculation.
import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Room } from "@/data/rooms";
import { useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { activeVariants, nameWithSeries, productName, productSeries, splitName } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { decorById } from "@/lib/decor";
import { requestItem } from "@/lib/requestItem";
import { cn } from "@/lib/utils";

const part = (thousandths?: number) => (thousandths === undefined ? undefined : `${thousandths / 10}%`);

export function RoomScreen({ room, first }: { room: Room; first?: boolean }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { data } = useProducts();
  const { seriesBySlug } = useSeries();
  const name = t(`rooms.${room.id}.name`);

  const pieces = room.pieces.flatMap((piece) => {
    const product = data?.products.find((p) => p.slug === piece.slug);
    const variants = product ? activeVariants(product) : [];
    const variant = variants.find((v) => v.size === piece.size) ?? variants[0];
    return product && variant ? [{ ...piece, product, variant }] : [];
  });

  const requestRoom = () => {
    const { selection } = decorById(room.decor);
    for (const { product, variant, quantity } of pieces) {
      addToCart(requestItem(product, variant, language, { selection }), quantity);
    }
    navigate("/cart");
  };

  return (
    <section id={room.id} className="room">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={room.tall} />
        <img
          src={room.wide}
          alt={t("home.roomAlt", { room: name })}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
        />
      </picture>
      <h2 className="mk-h1 room__name">{name}</h2>
      {pieces.map(({ product, size, wide, tall }) => (
        <Link
          key={product.slug}
          to={`/product/${product.slug}`}
          className={cn("spot", !wide && "spot--not-wide", !tall && "spot--not-tall")}
          style={
            {
              "--x": part(wide?.[0]),
              "--y": part(wide?.[1]),
              "--tall-x": part(tall?.[0]),
              "--tall-y": part(tall?.[1]),
            } as CSSProperties
          }
        >
          <span className="spot__label">
            {nameWithSeries(splitName(productName(product, language)).name, seriesBySlug(productSeries(product))?.name ?? "")}
            <span className="mk-num">{size.replace(/\*/g, " × ")}</span>
          </span>
        </Link>
      ))}
      <button type="button" className="mk-btn mk-btn--light room__request" disabled={!data} onClick={requestRoom}>
        {t("home.requestRoom")}
      </button>
    </section>
  );
}
