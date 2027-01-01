// src/components/scene/PiecesInRow.tsx — everything in the calculation along one wall, with the width
// it takes written above.
import { useElementWidth } from "@/hooks/useElementWidth";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { CartLine } from "@/hooks/useCartLines";
import { decorOfSelection, useDecor } from "@/lib/decor";
import { pulledBounds, shotOf } from "@/lib/shots";
import { BigNumber } from "./BigNumber";
import { ShotImage } from "./ShotImage";

/** More pieces than that are too small to tell apart; the width still counts them all. */
const DRAWN = 80;
const SHORTEST_WALL = 2600;
const LARGEST_SCALE = 0.215;

export function PiecesInRow({ lines }: { lines: CartLine[] }) {
  const { t } = useLanguage();
  const common = useDecor();
  const [ref, room] = useElementWidth<HTMLDivElement>(848);

  const pieces = lines
    .filter((line) => line.size && line.size.width > 0)
    .flatMap((line) => Array.from({ length: Math.min(line.item.quantity, DRAWN) }, () => line))
    .slice(0, DRAWN);
  const total = lines.reduce((sum, { size, item }) => sum + (size?.width ?? 0) * item.quantity, 0);
  if (pieces.length === 0) return null;

  const scale = Math.min(room / Math.max(total, SHORTEST_WALL), LARGEST_SCALE);
  const length = total * scale;
  const digits = Math.max(40, Math.min(132, length / 5));
  const tops = pieces.map(({ item, size }) => {
    const shot = shotOf(item.slug, item.size, item.variantSku);
    return shot ? pulledBounds(shot, size!.width, size!.height).height : size!.height;
  });
  const tallest = Math.max(...tops) * scale;
  const height = digits + 34 + tallest + 26;

  let x = 0;
  return (
    <div ref={ref} className="row-scene" style={{ height }}>
      <BigNumber value={total} length={length} size={digits} style={{ left: 0, top: 0 }} />
      <span className="dimline dimline--across" style={{ left: 0, top: digits + 12, width: length }} />
      {pieces.map((line, i) => {
        const left = x;
        const width = line.size!.width;
        x += width * scale;
        const shot = shotOf(line.item.slug, line.item.size, line.item.variantSku);
        const name = `${line.name}, ${width} ${t("common.mm")}`;
        const place = { left, bottom: 26 };
        return shot ? (
          <ShotImage
            key={i}
            shot={shot}
            decor={decorOfSelection(line.item.selection)?.id ?? common.id}
            scale={scale}
            width={width}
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
            style={{ ...place, width: width * scale, height: line.size!.height * scale }}
          />
        );
      })}
      <span className="row-scene__floor" />
    </div>
  );
}
