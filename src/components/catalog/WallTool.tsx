// src/components/catalog/WallTool.tsx — the customer pulls the wall, models of the catalogue stand
// against it by themselves. Cabinets fill it side by side and stand in a live room (live/LiveStage);
// of desks and beds the widest one that fits is taken and drawn flat. The flat drawing is also there
// while the room is loading and where it cannot be drawn.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { Dimension } from "@/components/scene/Dimension";
import { ShotImage } from "@/components/scene/ShotImage";
import { SizeField } from "@/components/scene/SizeField";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Pigment } from "@/data/furnitureTypes";
import { useElementWidth } from "@/hooks/useElementWidth";
import { usePlural } from "@/hooks/usePlural";
import { useDecor, type DecorId } from "@/lib/decor";
import { shotOf } from "@/lib/shots";
import { cn } from "@/lib/utils";
import { exactRow, fitWall, nextOfSameSize, WALL_LIMITS, type WallItem, type WallPiece, type WallSize } from "@/lib/wall";
import { canDrawLive } from "./live/support";
import "./wall-tool.css";

const LiveStage = lazy(() => import("./live/LiveStage"));

/** What the knobs reach without typing, mm. */
const USUAL_WIDTH = 4000;
const USUAL_WIDTH_PHONE = 2400;
const USUAL_HEIGHT = 2400;
/** Room above the drawing for the number, px. */
const ABOVE = 62;
/** Body and fronts of a decor as the live room knows them. */
const FINISH: Record<DecorId, [string, string]> = {
  wo: ["wenge", "oak"],
  aw: ["anthra", "white"],
  wh: ["white", "oak"],
  sw: ["stone", "white"],
  oo: ["oak", "oak"],
};
const NOBODY: number[] = [];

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
  /** Words on the button that opens the cabinets: doors or drawers. */
  openLabel: string;
  onAdd: (row: WallItem[]) => void;
  /** Asks for a single piece of exactly this size; cabinets are made to measure right here. */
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
  openLabel,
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

  // ---------- what stands there ----------
  const fit = useMemo(() => fitWall(pieces, width, height, repeat), [pieces, width, height, repeat]);
  const [asked, setAsked] = useState(false);
  /** From wall to wall, made to measure; also when no model of the catalogue is small enough. */
  const exact = repeat && (asked || (fit.row.length === 0 && pieces.length > 0));
  const items = useMemo<WallItem[]>(
    () => (exact ? exactRow(pieces, width, height) : fit.row.map((piece) => ({ piece, width: piece.width, height: piece.height }))),
    [exact, pieces, width, height, fit]
  );

  // Another model of the same size in the place of one of them.
  const rowKey = items.map(({ piece }) => `${piece.slug}|${piece.sku}`).join();
  const [swaps, setSwaps] = useState<{ key: string; to: Record<number, WallPiece> }>({ key: "", to: {} });
  const row = useMemo(
    () => items.map((item, i) => (swaps.key === rowKey && swaps.to[i] ? { ...item, piece: swaps.to[i] } : item)),
    [items, swaps, rowKey]
  );
  const swap = (index: number) =>
    setSwaps({
      key: rowKey,
      to: { ...(swaps.key === rowKey ? swaps.to : {}), [index]: nextOfSameSize(pieces, row[index].piece) },
    });
  const hasOthers = (index: number) => nextOfSameSize(pieces, row[index].piece) !== row[index].piece;

  // ---------- the live room ----------
  const frame = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<"off" | "coming" | "on">(() => (repeat && canDrawLive() ? "coming" : "off"));
  const [chosen, setChosen] = useState<number | null>(null);
  const [allOpen, setAllOpen] = useState(false);
  const many = row.length;
  const opened = useMemo(
    () => (allOpen ? Array.from({ length: many }, (_, i) => i) : chosen === null ? NOBODY : [chosen]),
    [allOpen, chosen, many]
  );
  const place = useMemo(
    () => ({
      width,
      height,
      row: row.flatMap(({ piece, ...made }) => {
        const shot = shotOf(piece.slug, piece.size, piece.sku);
        return shot ? [{ id: shot.id, ...made }] : [];
      }),
    }),
    [width, height, row]
  );
  /** On a small phone the link is under the picture: the page goes back to see the cabinets grow. */
  const askExact = () => {
    setAsked(!asked);
    if ((frame.current?.getBoundingClientRect().top ?? 0) > 40) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo?.({ top: 0, behavior: calm ? "auto" : "smooth" });
  };
  // Another number of cabinets: the one chosen before may be gone.
  useEffect(() => setChosen(null), [many]);

  // ---------- the drawing ----------
  const reachWidth = Math.max(phone ? USUAL_WIDTH_PHONE : USUAL_WIDTH, width);
  const drawnHeight = repeat ? height : loading ? drawn : Math.max(1100, ...row.map((item) => item.height + 260));
  const reachHeight = repeat ? Math.max(USUAL_HEIGHT, height) : drawnHeight;
  const scale = Math.min((stageWidth - (repeat ? 76 : 36)) / reachWidth, 0.215);
  const w = width * scale;
  const h = drawnHeight * scale;
  const taken = row.reduce((sum, item) => sum + item.width, 0);
  // There is room for the widest and the highest wall, so that nothing jumps while it is pulled.
  const total = floor + reachHeight * scale + ABOVE;
  let x = 0;

  const first = row[0]?.piece;
  const count = plural(noun, row.length);
  const answer =
    !first || (exact && !asked)
      ? t("wall.none")
      : !repeat
        ? `${nameOf(first)}, ${[first.width, first.depth, first.height].join("\u00a0×\u00a0")}`
        : !exact && fit.restWidth > 0
          ? t("wall.fits", { pieces: count, rest: fit.restWidth })
          : t("wall.fitsExactly", { pieces: count });

  return (
    <section className={cn("wall", live !== "off" && "wall--live")} data-pigment={pigment} data-live={live}>
      {live !== "off" && (
        <Suspense fallback={null}>
          <LiveStage
            pigment={pigment}
            place={place}
            decor={FINISH[decor.id]}
            opened={opened}
            chosen={allOpen ? null : chosen}
            frame={frame}
            onPull={(pulled) => onChange({ width, height, ...pulled })}
            onTap={(index) => {
              setAllOpen(false);
              setChosen(index === chosen && !allOpen ? null : index);
            }}
            onReady={() => setLive("on")}
            onFail={() => setLive("off")}
          />
        </Suspense>
      )}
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
            {repeat ? (
              (asked || (!exact && fit.restWidth > 0)) && (
                <button type="button" className="mk-link" onClick={askExact}>
                  {asked ? t("wall.serial") : t("wall.exactly", { width: width.toLocaleString("ru-RU") })}
                </button>
              )
            ) : (
              (!first || fit.restWidth > 0) && (
                <button type="button" className={first ? "mk-link" : "mk-btn mk-btn--light"} onClick={onAskOwn}>
                  {t("wall.exactly", { width: width.toLocaleString("ru-RU") })}
                </button>
              )
            )}
          </div>
        </div>

        <div ref={stage} className="wall__stage">
          <div ref={frame} className="wall__frame">
            {live !== "on" && (
              <div className="wall__drawing" style={{ height: total }}>
                <Dimension value={width} length={w} style={{ left: 0, bottom: floor + h + 24 }} />
                <div className="wall__place" style={{ left: 0, bottom: floor, width: w, height: h }} />
                {!loading && (
                  <div
                    className="wall__rest"
                    style={{ left: taken * scale, bottom: floor, width: Math.max(0, w - taken * scale), height: h }}
                  />
                )}

                {row.map(({ piece, width: made, height: tall }, i) => {
                  const left = x;
                  x += made * scale;
                  const shot = shotOf(piece.slug, piece.size, piece.sku);
                  if (!shot) return null;
                  const name = nameOf(piece);
                  const picture = (
                    <ShotImage shot={shot} decor={decor.id} scale={scale} width={made} height={exact ? tall : undefined} priority />
                  );
                  const at = { left, bottom: floor, width: made * scale };
                  return hasOthers(i) ? (
                    <button
                      key={i}
                      type="button"
                      className="wall__piece"
                      style={at}
                      onClick={() => swap(i)}
                      aria-label={t("wall.swap", { name })}
                      title={t("wall.swapHint")}
                    >
                      {picture}
                    </button>
                  ) : (
                    <span key={i} className="wall__piece" style={at} role="img" aria-label={name}>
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
            )}
          </div>

          {live !== "off" && (
            <div className="wall__tools">
              <DecorPicker />
              {chosen !== null && !allOpen && row[chosen] && hasOthers(chosen) ? (
                <button type="button" className="mk-chip" onClick={() => swap(chosen)}>
                  {t("wall.other")}
                </button>
              ) : (
                <button
                  type="button"
                  className="mk-chip"
                  aria-pressed={opened.length > 0}
                  onClick={() => {
                    setAllOpen(opened.length === 0);
                    setChosen(null);
                  }}
                >
                  {opened.length > 0 ? t("common.close") : phone ? t("product.viewOpen") : openLabel}
                </button>
              )}
            </div>
          )}
          {/* What the picture shows, for those who do not see it: each cabinet, and another one in its place. */}
          {live === "on" && (
            <ul className="mk-visually-hidden">
              {row.map(({ piece }, i) => (
                <li key={i}>
                  {hasOthers(i) ? (
                    <button type="button" onClick={() => swap(i)}>
                      {t("wall.swap", { name: nameOf(piece) })}
                    </button>
                  ) : (
                    nameOf(piece)
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <button type="button" className="wall__close" aria-label={t("common.close")} onClick={onClose}>
        <X size={24} aria-hidden="true" />
      </button>
    </section>
  );
}
