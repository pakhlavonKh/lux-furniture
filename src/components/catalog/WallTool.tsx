// src/components/catalog/WallTool.tsx — the customer gives the size of the place, catalogue models
// stand in it by themselves. Cabinets fill the wall side by side, of desks and beds the widest one
// that fits is taken.
import { useMemo, useState, type ReactNode } from "react";
import { BigNumber } from "@/components/scene/BigNumber";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { ShotImage } from "@/components/scene/ShotImage";
import { SizeField } from "@/components/scene/SizeField";
import { useLanguage } from "@/contexts/useLanguageHook";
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
/** Distances of the drawing, px. */
const FLOOR = 26;
const LINE_ABOVE = 44;
const NUMBER_ABOVE = 12;

interface WallToolProps {
  /** Title of the page and a line about the tool. */
  head: ReactNode;
  size: WallSize;
  onChange: (size: WallSize) => void;
  pieces: WallPiece[];
  /** The models have not arrived yet: the place is shown empty, as high as it will be (mm). */
  loading?: boolean;
  drawn?: number;
  exact?: boolean;
  /** Cabinets in a row, or one piece. */
  repeat: boolean;
  /** Key of the plural forms: "wall.cabinets". */
  noun: string;
  nameOf: (piece: WallPiece) => string;
  onAdd: (row: WallPiece[]) => void;
  /** Asks for furniture of exactly this size. */
  onAskOwn: () => void;
}

export function WallTool({
  head,
  size,
  onChange,
  pieces,
  loading,
  drawn = 1100,
  exact,
  repeat,
  noun,
  nameOf,
  onAdd,
  onAskOwn,
}: WallToolProps) {
  const { t, language } = useLanguage();
  const plural = usePlural();
  const decor = useDecor();
  const [stage, stageWidth] = useElementWidth<HTMLDivElement>(880);

  // On a phone the customer sees a shorter wall first, but can type any.
  const phone = stageWidth < 500;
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
  const canSwap = row.some((piece) => nextOfSameSize(pieces, piece) !== piece);

  // ---------- the drawing ----------
  const reachWidth = Math.max(phone ? USUAL_WIDTH_PHONE : USUAL_WIDTH, width);
  const drawnHeight = repeat ? height : loading ? drawn : Math.max(1100, ...row.map((p) => p.height + 260));
  const reachHeight = repeat ? Math.max(USUAL_HEIGHT, height) : drawnHeight;
  const scale = Math.min((stageWidth - (phone ? (repeat ? 84 : 40) : repeat ? 170 : 60)) / reachWidth, 0.215);
  const digits = (side: number) => Math.max(40, scale * (330 + side * 0.08));
  const w = width * scale;
  const h = drawnHeight * scale;
  const taken = row.reduce((sum, p) => sum + p.width, 0);
  // From the bottom: the floor, the place, its dimension line and the number above the line. There is
  // room for the widest and the highest place, so that nothing jumps while the wall is pulled.
  const line = FLOOR + h + LINE_ABOVE;
  const total = FLOOR + reachHeight * scale + LINE_ABOVE + NUMBER_ABOVE + digits(reachWidth) + 4;
  let x = 0;

  // ---------- the answer ----------
  const [first] = row;
  const sameSize = row.every((p) => p.width === first?.width);
  const pieceSize = first && [first.width, first.depth, first.height].join("\u00a0×\u00a0");
  const count = plural(noun, row.length);
  const main = !first
    ? t("wall.none")
    : !repeat
      ? t("wall.fitsOne", { name: nameOf(first), size: pieceSize })
      : sameSize
        ? t("wall.fits", { pieces: count, size: pieceSize })
        : t("wall.fitsMixed", { pieces: count, widths: row.map((p) => p.width).join(" + "), height: first.height });
  const rest = !first
    ? t("wall.noneRest")
    : !repeat
      ? fit.restWidth > 0
        ? t("wall.restOne", { width: fit.restWidth })
        : t("wall.exactOne")
      : fit.restWidth === 0
        ? t("wall.exactRow", { height: fit.restHeight })
        : fit.restHeight === 0
          ? t("wall.restSide", { width: fit.restWidth })
          : t("wall.restRow", { width: fit.restWidth, height: fit.restHeight });

  return (
    <div className="wall mk-container">
      <div className="wall__side">
        <div className="wall__head">{head}</div>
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
          {!loading && (
            <>
              <b>{main}</b> {rest}
            </>
          )}
        </p>
        <div className="mk-row wall__buttons">
          {loading ? (
            (exact ? ["add"] : ["add", "exactly"]).map((id) => (
              <span key={id} className="mk-btn mk-btn--scene-line wall__waiting" aria-hidden="true">
                {t("card.add")}
              </span>
            ))
          ) : first ? (
            <>
              <button type="button" className="mk-btn mk-btn--scene" onClick={() => onAdd(row)}>
                {repeat ? t("wall.add", { pieces: count }) : t("card.add")}
              </button>
              {fit.restWidth > 0 && (
                <button type="button" className="mk-btn mk-btn--scene-line" onClick={onAskOwn}>
                  {t("wall.exactly", { width })}
                </button>
              )}
            </>
          ) : (
            <button type="button" className="mk-btn mk-btn--scene" onClick={onAskOwn}>
              {t("wall.askOwn")}
            </button>
          )}
        </div>
      </div>

      <div className="wall__stage-side">
        <div ref={stage} className="wall__stage" style={{ height: total }} lang={language}>
          <BigNumber value={width} length={w} size={digits(width)} style={{ left: 0, bottom: line + NUMBER_ABOVE }} />
          <span className="dimline dimline--across" style={{ left: 0, width: w, bottom: line }} />

          <div className="wall__place" style={{ left: 0, bottom: FLOOR, width: w, height: h }} />
          {!loading && (
            <div
              className="wall__rest"
              style={{ left: taken * scale, bottom: FLOOR, width: Math.max(0, w - taken * scale), height: h }}
            />
          )}

          {row.map((piece, i) => {
            const left = x;
            x += piece.width * scale;
            const shot = shotOf(piece.slug, piece.size, piece.sku);
            if (!shot) return null;
            const name = nameOf(piece);
            const picture = <ShotImage shot={shot} decor={decor.id} scale={scale} width={piece.width} priority />;
            const place = { left, bottom: FLOOR, width: piece.width * scale };
            return nextOfSameSize(pieces, piece) !== piece ? (
              <button
                key={i}
                type="button"
                className="wall__piece"
                style={place}
                onClick={() => swap(i)}
                aria-label={t("wall.swap", { name })}
                title={t("wall.swap", { name })}
              >
                {picture}
              </button>
            ) : (
              <span key={i} className="wall__piece" style={place} role="img" aria-label={name}>
                {picture}
              </span>
            );
          })}

          <span className="wall__floor" style={{ bottom: FLOOR }} />

          {repeat && (
            <>
              {!phone && <span className="dimline dimline--up" style={{ left: w + 46, bottom: FLOOR, height: h }} />}
              <BigNumber
                vertical
                value={height}
                length={h}
                size={phone ? 58 : digits(height)}
                style={{ left: w + (phone ? 12 : 58), bottom: FLOOR }}
              />
            </>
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
              bottom: line - 31,
              width: (reachWidth - WALL_LIMITS.width[0]) * scale + 64,
            }}
          />
          {repeat && !phone && (
            <input
              type="range"
              className="grip grip--up"
              aria-label={t("wall.height")}
              min={WALL_LIMITS.height[0]}
              max={reachHeight}
              step={50}
              value={height}
              onChange={(e) => onChange({ width, height: Number(e.target.value) })}
              style={{
                left: w + 46 - 31,
                bottom: FLOOR + WALL_LIMITS.height[0] * scale - 32,
                width: (reachHeight - WALL_LIMITS.height[0]) * scale + 64,
              }}
            />
          )}
        </div>

        <div className="wall__foot">
          <DecorPicker />
          <span className="wall__decor">
            {t(`decor.${decor.id}`)}
            <span className="wall__hint" style={{ visibility: canSwap ? undefined : "hidden" }}>
              {t("wall.swapHint")}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
