// src/components/catalog/WallTool.tsx — the customer pulls the wall, models of the catalogue stand
// against it by themselves. Cabinets fill it side by side, of desks and beds the widest one that fits
// is taken.
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Dimension } from "@/components/scene/Dimension";
import { ShotImage } from "@/components/scene/ShotImage";
import { SizeField } from "@/components/scene/SizeField";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Pigment } from "@/data/furnitureTypes";
import { useElementWidth } from "@/hooks/useElementWidth";
import { usePlural } from "@/hooks/usePlural";
import { useDecor } from "@/lib/decor";
import { shotOf } from "@/lib/shots";
import { fitWall, nextOfSameSize, WALL_LIMITS, type WallPiece, type WallSize } from "@/lib/wall";
import "./wall-tool.css";

/** What the knobs reach without typing, mm. */
const USUAL_WIDTH = 4000;
const USUAL_WIDTH_PHONE = 2400;
const USUAL_HEIGHT = 2400;
/** Room above the drawing for the number, px. */
const ABOVE = 62;

interface WallToolProps {
  title: string;
  pigment: Pigment;
  size: WallSize;
  onChange: (size: WallSize) => void;
  pieces: WallPiece[];
  /** The models have not arrived yet: the wall is shown empty, as high as it will be (mm). */
  loading?: boolean;
  drawn?: number;
  /** Cabinets in a row, or one piece. */
  repeat: boolean;
  /** Key of the plural forms: "wall.cabinets". */
  noun: string;
  nameOf: (piece: WallPiece) => string;
  onAdd: (row: WallPiece[]) => void;
  /** Asks for furniture of exactly this size. */
  onAskOwn: () => void;
  onClose: () => void;
}

export function WallTool({
  title,
  pigment,
  size,
  onChange,
  pieces,
  loading,
  drawn = 1100,
  repeat,
  noun,
  nameOf,
  onAdd,
  onAskOwn,
  onClose,
}: WallToolProps) {
  const { t } = useLanguage();
  const plural = usePlural();
  const decor = useDecor();
  const [stage, stageWidth] = useElementWidth<HTMLDivElement>(880);

  // On a phone the customer sees a shorter wall first, but can type any.
  const phone = stageWidth < 500;
  const floor = phone ? 8 : 56;
  const { width, height } = size;
  const fit = useMemo(() => fitWall(pieces, width, height, repeat), [pieces, width, height, repeat]);

  // A tap on a cabinet puts another model of the same size in its place.
  const rowKey = fit.row.map((p) => `${p.slug}|${p.sku}`).join();
  const [swaps, setSwaps] = useState<{ key: string; to: Record<number, WallPiece> }>({ key: "", to: {} });
  const row = fit.row.map((piece, i) => (swaps.key === rowKey && swaps.to[i]) || piece);
  const swap = (index: number) =>
    setSwaps({
      key: rowKey,
      to: { ...(swaps.key === rowKey ? swaps.to : {}), [index]: nextOfSameSize(pieces, row[index]) },
    });

  // ---------- the drawing ----------
  const reachWidth = Math.max(phone ? USUAL_WIDTH_PHONE : USUAL_WIDTH, width);
  const drawnHeight = repeat ? height : loading ? drawn : Math.max(1100, ...row.map((p) => p.height + 260));
  const reachHeight = repeat ? Math.max(USUAL_HEIGHT, height) : drawnHeight;
  const scale = Math.min((stageWidth - (repeat ? 76 : 36)) / reachWidth, 0.215);
  const w = width * scale;
  const h = drawnHeight * scale;
  const taken = row.reduce((sum, p) => sum + p.width, 0);
  // There is room for the widest and the highest wall, so that nothing jumps while it is pulled.
  const total = floor + reachHeight * scale + ABOVE;
  let x = 0;

  const [first] = row;
  const count = plural(noun, row.length);
  const answer = !first
    ? t("wall.none")
    : !repeat
      ? `${nameOf(first)}, ${[first.width, first.depth, first.height].join("\u00a0×\u00a0")}`
      : fit.restWidth > 0
        ? t("wall.fits", { pieces: count, rest: fit.restWidth })
        : t("wall.fitsExactly", { pieces: count });

  return (
    <section className="wall" data-pigment={pigment}>
      <div className="mk-container wall__inner">
        <div className="wall__side">
          <h1 className="mk-h2 mk-h2--small">{title}</h1>
          <div className="wall__fields">
            <SizeField
              label={t("wall.width")}
              value={width}
              min={WALL_LIMITS.width[0]}
              max={WALL_LIMITS.width[1]}
              onChange={(next) => onChange({ width: next, height })}
            />
            {repeat && (
              <SizeField
                label={t("wall.height")}
                value={height}
                min={WALL_LIMITS.height[0]}
                max={WALL_LIMITS.height[1]}
                onChange={(next) => onChange({ width, height: next })}
              />
            )}
          </div>
          <p className="wall__answer" aria-live="polite">
            {!loading && answer}
          </p>
          <div className="mk-row wall__buttons" style={{ visibility: loading ? "hidden" : undefined }}>
            {first && (
              <button type="button" className="mk-btn mk-btn--light" onClick={() => onAdd(row)}>
                {t("card.add")}
              </button>
            )}
            {(!first || fit.restWidth > 0) && (
              <button type="button" className={first ? "mk-link" : "mk-btn mk-btn--light"} onClick={onAskOwn}>
                {t("wall.exactly", { width: width.toLocaleString("ru-RU") })}
              </button>
            )}
          </div>
        </div>

        <div ref={stage} className="wall__stage" style={{ height: total }}>
          <Dimension value={width} length={w} style={{ left: 0, bottom: floor + h + 24 }} />
          <div className="wall__place" style={{ left: 0, bottom: floor, width: w, height: h }} />
          {!loading && (
            <div
              className="wall__rest"
              style={{ left: taken * scale, bottom: floor, width: Math.max(0, w - taken * scale), height: h }}
            />
          )}

          {row.map((piece, i) => {
            const left = x;
            x += piece.width * scale;
            const shot = shotOf(piece.slug, piece.size, piece.sku);
            if (!shot) return null;
            const name = nameOf(piece);
            const picture = <ShotImage shot={shot} decor={decor.id} scale={scale} width={piece.width} priority />;
            const place = { left, bottom: floor, width: piece.width * scale };
            return nextOfSameSize(pieces, piece) !== piece ? (
              <button
                key={i}
                type="button"
                className="wall__piece"
                style={place}
                onClick={() => swap(i)}
                aria-label={t("wall.swap", { name })}
                title={t("wall.swapHint")}
              >
                {picture}
              </button>
            ) : (
              <span key={i} className="wall__piece" style={place} role="img" aria-label={name}>
                {picture}
              </span>
            );
          })}

          {repeat && (
            <Dimension vertical value={height} length={h} style={{ left: w + (phone ? 12 : 22), bottom: floor }} />
          )}

          <input
            type="range"
            className="grip"
            aria-label={t("wall.width")}
            min={WALL_LIMITS.width[0]}
            max={reachWidth}
            step={50}
            value={width}
            onChange={(e) => onChange({ width: Number(e.target.value), height })}
            style={{
              left: WALL_LIMITS.width[0] * scale - 32,
              bottom: floor + h - 32,
              width: (reachWidth - WALL_LIMITS.width[0]) * scale + 64,
            }}
          />
        </div>
      </div>
      <button type="button" className="wall__close" aria-label={t("common.close")} onClick={onClose}>
        <X size={24} aria-hidden="true" />
      </button>
    </section>
  );
}
