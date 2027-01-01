// src/components/product/ProductStage.tsx — the model on the coloured scene: from the front with its
// width and height written along it, with the doors open, from the side, and in uploaded photos.
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { BigNumber } from "@/components/scene/BigNumber";
import { ShotImage } from "@/components/scene/ShotImage";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { ProductData } from "@/lib/api";
import { DECORS, useDecor } from "@/lib/decor";
import { dimensionsOf, pulledBounds, shotBounds, shotOf, shotUrl, type ShotView } from "@/lib/shots";

type View = ShotView | "photo";

/** The camera looks slightly from above: a height takes a little less of the picture. */
const UP = 0.98163;
const LARGEST_SCALE = 0.42;
/** Everything around the piece on the first screen: the header, the numbers, the choice of views. */
const AROUND = 350;

interface ProductStageProps {
  product: ProductData;
  name: string;
  size?: string;
  sku?: string;
  /** Size typed by the customer, mm: the picture follows it. */
  own?: { width?: number; height?: number };
  photos: string[];
  /** Words on the button that opens the piece: doors or drawers. */
  openLabel: string;
}

/** Pictures the visitor is likely to ask for next. */
function preload(urls: string[]) {
  const load = () => urls.forEach((url) => Object.assign(new Image(), { src: url }));
  const idle = window.requestIdleCallback;
  if (idle) {
    const id = idle(load, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = window.setTimeout(load, 1500);
  return () => window.clearTimeout(timer);
}

export function ProductStage({ product, name, size, sku, own, photos, openLabel }: ProductStageProps) {
  const { t } = useLanguage();
  const decor = useDecor();
  const [stage, stageWidth] = useElementWidth<HTMLDivElement>(840);
  const shot = shotOf(product.slug, size, sku);
  // The piece and the buttons under it fit into the window it was opened in.
  const [tallest] = useState(() => Math.max(460, Math.min(690, window.innerHeight - AROUND)));
  const [chosen, setView] = useState<View>("front");

  const views: View[] = [
    ...(shot ? (["front", ...(shot.opens ? ["open"] : []), "side"] as View[]) : []),
    ...(photos.length > 0 ? (["photo"] as View[]) : []),
  ];
  const view = views.includes(chosen) ? chosen : views[0];

  const shotId = shot?.id;
  useEffect(() => {
    if (!shot) return;
    return preload([
      ...DECORS.map((d) => shotUrl(shot, d.id)),
      ...(shot.opens ? [shotUrl(shot, decor.id, "open")] : []),
      shotUrl(shot, decor.id, "side"),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new object for the same picture
  }, [shotId, decor.id]);

  const phone = stageWidth < 560;
  // Other views are shot in one size only: they keep the size of the picture.
  const real = dimensionsOf(product, size);
  const width = view === "front" ? (own?.width ?? real?.width) : undefined;
  const height = view === "front" ? (own?.height ?? real?.height) : undefined;
  const drawing = useMemo(() => {
    if (!shot) return undefined;
    const box = pulledBounds(shot, width, height);
    const aside = phone ? 104 : 250;
    const scale = Math.min((stageWidth - aside) / box.width, (phone ? 400 : tallest) / box.height, LARGEST_SCALE);
    const length = box.width * scale;
    const tall = Math.min((height ?? shot.height) * UP, box.height) * scale;
    const digits = (side: number, most: number) => Math.round(Math.max(phone ? 34 : 44, Math.min(most, side / 3)));
    const across = digits(length, phone ? 64 : 84);
    const up = digits(tall, phone ? 56 : 84);
    // The height stands at the left: the piece moves aside to make room for it.
    const left = Math.round((stageWidth - length) / 2 + (phone ? 34 : 44));
    const top = 12 + across + 28;
    return { scale, length, height: tall, across, up, left, top, floor: top + box.height * scale };
  }, [shot, width, height, phone, tallest, stageWidth]);

  const foot = phone ? 156 : 138;
  const stageHeight = drawing ? drawing.floor + foot : phone ? 420 : 640;

  const label = (v: View) =>
    v === "front" ? t("product.viewFront") : v === "open" ? openLabel : v === "side" ? t("product.viewSide") : t("product.viewPhoto");

  return (
    <div ref={stage} className="pstage">
      <div className="pstage__inner" style={{ height: stageHeight }}>
      {shot && drawing && (view === "front" || view === "open") && (
        <>
          <BigNumber
            value={width ?? shot.width}
            length={drawing.length}
            size={drawing.across}
            style={{ left: drawing.left, top: 12 }}
          />
          <span
            className="dimline dimline--across"
            style={{ left: drawing.left, top: drawing.top - 16, width: drawing.length }}
          />
          <BigNumber
            vertical
            value={height ?? shot.height}
            length={drawing.height}
            size={drawing.up}
            style={{
              left: drawing.left - (view === "open" ? (phone ? 30 : 68) : phone ? 14 : 30) - drawing.up - 10,
              top: drawing.floor - drawing.height,
            }}
          />
          <span
            className="dimline dimline--up"
            style={{
              left: drawing.left - (view === "open" ? (phone ? 30 : 68) : phone ? 14 : 30),
              top: drawing.floor - drawing.height,
              height: drawing.height,
            }}
          />
          <ShotImage
            shot={shot}
            decor={decor.id}
            scale={drawing.scale}
            view={view}
            width={width}
            height={height}
            alt={`${name}, ${label(view)}, ${t(`decor.${decor.id}`)}`}
            priority
            className="pstage__shot"
            style={{ left: drawing.left, top: drawing.top }}
          />
        </>
      )}

      {shot && drawing && view === "side" && (
        <SideView shot={shot} name={name} room={stageWidth} floor={drawing.floor} phone={phone} label={label("side")} />
      )}

      {view === "photo" && <Photos photos={photos} name={name} height={stageHeight - foot} />}

      {!view && (
        <div className="pstage__drawing" style={{ height: stageHeight - 40 }}>
          <ProductPicture product={product} size={size} maxWidth={280} maxHeight={220} alt={name} />
        </div>
      )}

      {shot && view !== "photo" && (
        <p className="pstage__note">{t(shot.approximate ? "product.pictureApproximate" : "product.pictureNote")}</p>
      )}

      {views.length > 1 && (
        <div className="mk-chips mk-chips--scene pstage__views" role="group" aria-label={t("product.viewLabel")}>
          {views.map((v) => (
            <button key={v} type="button" className="mk-chip" aria-pressed={v === view} onClick={() => setView(v)}>
              {label(v)}
            </button>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

interface SideViewProps {
  shot: NonNullable<ReturnType<typeof shotOf>>;
  name: string;
  room: number;
  floor: number;
  phone: boolean;
  label: string;
}

/** Turned to show the depth. It cannot be measured along its edges, so the size is written under it. */
function SideView({ shot, name, room, floor, phone, label }: SideViewProps) {
  const { t } = useLanguage();
  const decor = useDecor();
  const piece = shotBounds(shot, "side");
  const scale = Math.min((room - (phone ? 40 : 140)) / piece.width, (floor - 70) / piece.height, 0.36);
  return (
    <>
      <p className="pstage__size">
        <span className="mk-num">
          {shot.width} × {shot.depth} × {shot.height}
        </span>{" "}
        {t("common.mm")}
      </p>
      <ShotImage
        shot={shot}
        decor={decor.id}
        scale={scale}
        view="side"
        alt={`${name}, ${label}, ${t(`decor.${decor.id}`)}`}
        priority
        className="pstage__shot"
        style={{ left: (room - piece.width * scale) / 2, top: floor - piece.height * scale }}
      />
    </>
  );
}

function Photos({ photos, name, height }: { photos: string[]; name: string; height: number }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  const turn = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  return (
    <div className="pstage__photos" style={{ height }}>
      <img src={current} alt={t("product.photoAlt", { name, index: index + 1 })} />
      {photos.length > 1 && (
        <div className="pstage__turn">
          <button type="button" className="mk-header__icon" onClick={() => turn(-1)} aria-label={t("product.prevPhoto")}>
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <span className="mk-num">
            {index + 1}/{photos.length}
          </span>
          <button type="button" className="mk-header__icon" onClick={() => turn(1)} aria-label={t("product.nextPhoto")}>
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
