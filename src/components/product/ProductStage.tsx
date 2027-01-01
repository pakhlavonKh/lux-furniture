// src/components/product/ProductStage.tsx — the model in a light room of the colour of its type. Two
// buttons: the sizes, where the piece can be pulled to another width, and what is behind the doors.
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { Dimension } from "@/components/scene/Dimension";
import { ShotImage } from "@/components/scene/ShotImage";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Pigment } from "@/data/furnitureTypes";
import { useElementSize } from "@/hooks/useElementSize";
import type { ProductData } from "@/lib/api";
import { DECORS, useDecor } from "@/lib/decor";
import {
  dimensionsOf,
  pulledBounds,
  shotBounds,
  shotFrame,
  shotOf,
  shotSources,
  shotUrl,
  type Shot,
  type ShotView,
} from "@/lib/shots";

type View = ShotView | "photo";

/** The camera looks slightly from above: a height takes a little less of the picture. */
const UP = 0.98163;
/** More pixels to a millimetre than that and the picture is no longer sharp. */
const LARGEST_SCALE = 0.56;
/** How far the knob pulls, parts of the real width, and its step, mm. */
const PULL = { from: 0.5, to: 1.6, step: 50 };

interface ProductStageProps {
  product: ProductData;
  name: string;
  pigment?: Pigment;
  size?: string;
  sku?: string;
  /** Size typed by the customer, mm: the picture follows it. */
  own?: { width?: number; height?: number };
  onPull: (width: number) => void;
  photos: string[];
  /** Words on the button that opens the piece: doors or drawers. */
  openLabel: string;
}

/** Pictures the visitor is likely to ask for next. */
function preload(pictures: { src: string; srcSet?: string; sizes?: string }[]) {
  const load = () =>
    pictures.forEach(({ src, srcSet = "", sizes = "" }) => Object.assign(new Image(), { sizes, srcset: srcSet, src }));
  const idle = window.requestIdleCallback;
  if (idle) {
    const id = idle(load, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = window.setTimeout(load, 1500);
  return () => window.clearTimeout(timer);
}

export function ProductStage({ product, name, pigment, size, sku, own, onPull, photos, openLabel }: ProductStageProps) {
  const { t } = useLanguage();
  const decor = useDecor();
  const [stage, room] = useElementSize<HTMLDivElement>({ width: 860, height: 760 });
  const shot = shotOf(product.slug, size, sku);
  const rest: View | undefined = shot ? "side" : photos.length > 0 ? "photo" : undefined;
  const [chosen, setView] = useState<View>();

  // A size of one's own is measured: the drawing appears by itself.
  const isOwn = Boolean(own);
  useEffect(() => {
    if (isOwn) setView("front");
  }, [isOwn]);

  const views: { id: View; label: string }[] = [
    ...(shot ? [{ id: "front" as View, label: t("product.viewSizes") }] : []),
    ...(shot?.opens ? [{ id: "open" as View, label: openLabel }] : []),
    ...(shot && photos.length > 0 ? [{ id: "photo" as View, label: t("product.viewPhoto") }] : []),
  ];
  const view = views.some(({ id }) => id === chosen) ? chosen : rest;

  const phone = room.width < 560;
  const foot = phone ? 92 : Math.round(room.height * 0.17);
  const free = { width: room.width * 0.78, height: room.height - foot - (phone ? 44 : 90) };

  const shotId = shot?.id;
  useEffect(() => {
    if (!shot) return;
    const width = shotFrame(shot, "side").width * standingScale(shot, "side", free);
    return preload([
      ...DECORS.map((d) => shotSources(shot, d.id, width)),
      { src: shotUrl(shot, decor.id) },
      ...(shot.opens ? [{ src: shotUrl(shot, decor.id, "open") }] : []),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new object for the same picture
  }, [shotId, decor.id]);

  return (
    <div ref={stage} className="pstage" data-pigment={pigment}>
      {view !== "photo" && <div className="pstage__light" aria-hidden="true" />}
      {shot && view === "front" && (
        <Measured
          shot={shot}
          name={name}
          room={room}
          foot={foot}
          real={dimensionsOf(product, size)}
          own={own}
          onPull={onPull}
        />
      )}
      {shot && (view === "side" || view === "open") && (
        <Standing shot={shot} view={view} name={name} room={room} foot={foot} free={free} />
      )}
      {view === "photo" && <Photos photos={photos} name={name} />}
      {!view && (
        <div className="pstage__drawing">
          <ProductPicture product={product} size={size} maxWidth={280} maxHeight={220} alt={name} />
        </div>
      )}

      {views.length > 0 && (
        <div className="pstage__views" role="group" aria-label={t("product.viewLabel")}>
          {views.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="mk-chip"
              aria-pressed={view === id}
              onClick={() => setView(view === id ? rest : id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {shot && view !== "photo" && (
        <p className="pstage__note">{t(shot.approximate ? "product.pictureApproximate" : "product.pictureNote")}</p>
      )}
    </div>
  );
}

interface Room {
  width: number;
  height: number;
}

/** As large as the piece fits. Opened doors stand out of it. */
function standingScale(shot: Shot, view: ShotView, free: Room) {
  const box = shotBounds(shot, view);
  return Math.min(free.width / (view === "open" ? box.width * 1.25 : box.width), free.height / box.height, LARGEST_SCALE);
}

interface StandingProps {
  shot: Shot;
  view: ShotView;
  name: string;
  room: Room;
  foot: number;
  free: Room;
}

/** The piece in the middle of the room. */
function Standing({ shot, view, name, room, foot, free }: StandingProps) {
  const { t } = useLanguage();
  const decor = useDecor();
  const scale = standingScale(shot, view, free);
  return (
    <ShotImage
      shot={shot}
      decor={decor.id}
      scale={scale}
      view={view}
      alt={`${name}, ${t(`decor.${decor.id}`)}`}
      priority
      className="pstage__shot"
      style={{ left: (room.width - shotBounds(shot, view).width * scale) / 2, bottom: foot }}
    />
  );
}

interface MeasuredProps {
  shot: Shot;
  name: string;
  room: Room;
  foot: number;
  real?: { width: number; height: number };
  own?: { width?: number; height?: number };
  onPull: (width: number) => void;
}

/** From the front with its sizes. The left side stands still, the right one goes with the knob. */
function Measured({ shot, name, room, foot, real, own, onPull }: MeasuredProps) {
  const { t } = useLanguage();
  const decor = useDecor();
  const phone = room.width < 560;
  const width = own?.width ?? real?.width ?? shot.width;
  const height = own?.height ?? real?.height ?? shot.height;
  const { from, to, step } = useMemo(() => {
    const base = real?.width ?? shot.width;
    const round = (mm: number) => Math.round(mm / PULL.step) * PULL.step;
    return { from: round(base * PULL.from), to: round(base * PULL.to), step: PULL.step };
  }, [real?.width, shot.width]);

  const box = pulledBounds(shot, width, height);
  const aside = phone ? 64 : 110;
  const reach = Math.max(to, box.width);
  const scale = Math.min(
    (room.width - aside - (phone ? 36 : 72)) / reach,
    (room.height - foot - (phone ? 84 : 150)) / Math.max(box.height, pulledBounds(shot, width).height),
    LARGEST_SCALE
  );
  const left = Math.round(aside + (room.width - aside - (phone ? 36 : 72) - reach * scale) / 2);
  const length = box.width * scale;
  const tall = Math.min(height * UP, box.height) * scale;
  const top = foot + box.height * scale;

  return (
    <>
      <Dimension value={width} length={length} style={{ left, bottom: top + 18 }} />
      <Dimension vertical value={height} length={tall} style={{ left: left - (phone ? 52 : 70), bottom: foot }} />
      <ShotImage
        shot={shot}
        decor={decor.id}
        scale={scale}
        width={width}
        height={height}
        alt={`${name}, ${width} × ${height} ${t("common.mm")}`}
        priority
        className="pstage__shot"
        style={{ left, bottom: foot }}
      />
      <input
        type="range"
        className="grip"
        aria-label={t("product.pull")}
        min={from}
        max={to}
        step={step}
        value={Math.min(to, Math.max(from, width))}
        onChange={(e) => onPull(Number(e.target.value))}
        style={{
          left: left + from * scale - 32,
          bottom: foot + (box.height * scale) / 2 - 32,
          width: (to - from) * scale + 64,
        }}
      />
    </>
  );
}

function Photos({ photos, name }: { photos: string[]; name: string }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  const turn = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  return (
    <div className="pstage__photos">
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
