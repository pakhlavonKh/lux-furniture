// src/components/scene/PiecesInRow.tsx — everything in the calculation along one wall, with the width
// it takes written above.
import { useElementWidth } from "@/hooks/useElementWidth";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { CartLine } from "@/hooks/useCartLines";
import { decorOfSelection, useDecor } from "@/lib/decor";
import { pulledBounds, shotOf } from "@/lib/shots";
import { Dimension } from "./Dimension";
import { ShotImage } from "./ShotImage";

/** More pieces than that are too small to tell apart; the width still counts them all. */
const DRAWN = 80;
const SHORTEST_WALL = 2600;
const LARGEST_SCALE = 0.17;
/** Distances of the drawing, px. */
const SIDE = 36;
const FLOOR = 40;
const ABOVE = 72;

export function PiecesInRow({ lines }: { lines: CartLine[] }) {
  const { t } = useLanguage();
  const common = useDecor();
  const [ref, width] = useElementWidth<HTMLDivElement>(848);
  const room = width - SIDE * 2;

  const pieces = lines
    .filter((line) => line.size && line.size.width > 0)
    .flatMap((line) => Array.from({ length: Math.min(line.item.quantity, DRAWN) }, () => line))
    .slice(0, DRAWN);
  const total = lines.reduce((sum, { size, item }) => sum + (size?.width ?? 0) * item.quantity, 0);
  if (pieces.length === 0) return null;

  const scale = Math.min(room / Math.max(total, SHORTEST_WALL), LARGEST_SCALE);
  const tops = pieces.map(({ item, size }) => {
    const shot = shotOf(item.slug, item.size, item.variantSku);
    return shot ? pulledBounds(shot, size!.width, size!.height).height : size!.height;
  });
  const tallest = Math.max(...tops) * scale;
  const start = SIDE + (room - total * scale) / 2;

  let x = start;
  return (
    <div ref={ref} className="row-scene" style={{ height: FLOOR + tallest + ABOVE }}>
      <Dimension value={total} length={total * scale} style={{ left: start, top: 26 }} />
      {pieces.map((line, i) => {
        const left = x;
        const pieceWidth = line.size!.width;
        x += pieceWidth * scale;
        const shot = shotOf(line.item.slug, line.item.size, line.item.variantSku);
        const name = `${line.name}, ${pieceWidth} ${t("common.mm")}`;
        const place = { left, bottom: FLOOR };
        return shot ? (
          <ShotImage
            key={i}
            shot={shot}
            decor={decorOfSelection(line.item.selection)?.id ?? common.id}
            scale={scale}
            width={pieceWidth}
            height={line.size!.height}
            alt={name}
            className="row-scene__piece"
            style={place}
            priority
          />
        ) : (
          // A model without a picture: only the place it takes.
          <span
            key={i}
            role="img"
            aria-label={name}
            className="row-scene__place"
            style={{ ...place, width: pieceWidth * scale, height: line.size!.height * scale }}
          />
        );
      })}
    </div>
  );
}
