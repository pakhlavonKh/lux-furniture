// src/components/catalog/Lineup.tsx — models side by side on one floor with metre marks: a cabinet
// is as much taller than a desk as it is in life. A long row is scrolled sideways.
import { Link } from "react-router-dom";
import { BrandGlyph } from "@/components/brand/BrandMark";
import { ShotImage } from "@/components/scene/ShotImage";
import { useLanguage } from "@/contexts/useLanguageHook";
import { productName } from "@/lib/catalog";
import { useDecor } from "@/lib/decor";
import type { LineupPiece } from "@/lib/lineup";
import { pulledBounds } from "@/lib/shots";

interface LineupProps {
  pieces: LineupPiece[];
  /** Pixels per millimetre. */
  scale?: number;
  label: string;
  /** Metre marks on the floor. */
  ruler?: boolean;
  /** The elephant of the logo next to the first piece, 170 mm high: everybody knows its size. */
  elephant?: boolean;
}

const GAP = 30;
const CAPTION = 96;
const ELEPHANT = { width: 276, height: 170 };

export function Lineup({ pieces, scale = 0.172, label, ruler = true, elephant }: LineupProps) {
  const { t, language } = useLanguage();
  const decor = useDecor();
  const tallest = Math.max(600, ...pieces.map(({ shot, size }) => pulledBounds(shot, size.width).height));
  const floor = Math.round(tallest * scale + 44);

  let x = elephant ? ELEPHANT.width * scale + GAP : 0;
  const places = pieces.map(({ product, shot, size }) => {
    const left = x;
    const width = size.width * scale;
    // A narrow piece still needs room for its name.
    x += Math.max(width, 96) + GAP;
    return { product, shot, size, left, width };
  });

  return (
    <div className="rail" tabIndex={0} role="region" aria-label={label}>
      <div className="lineup" style={{ width: x, height: floor + (ruler ? 36 : 12) + CAPTION }}>
        {places.map(({ product, shot, size, left, width }) => {
          const name = productName(product, language);
          return (
            <div key={product.slug}>
              <Link
                to={`/product/${product.slug}`}
                className="lineup__piece"
                style={{ left, bottom: (ruler ? 36 : 12) + CAPTION, width }}
                aria-label={`${name}, ${size.width} × ${size.depth} × ${size.height} ${t("common.mm")}`}
              >
                <ShotImage shot={shot} decor={decor.id} scale={scale} width={size.width} />
                <span className="lineup__dim lineup__dim--width mk-num" aria-hidden="true">
                  {size.width}
                </span>
                <span className="lineup__dim lineup__dim--height mk-num" aria-hidden="true">
                  {size.height}
                </span>
              </Link>
              <p
                className="lineup__caption"
                style={{ left, top: floor + (ruler ? 36 : 12), width: Math.max(width, 96) + GAP - 14 }}
              >
                {name}
                <span className="mk-num">
                  {size.width} × {size.height}
                </span>
              </p>
            </div>
          );
        })}
        {elephant && (
          <span className="lineup__elephant" style={{ top: floor - ELEPHANT.height * scale, width: ELEPHANT.width * scale }}>
            <BrandGlyph />
          </span>
        )}
        <span className="lineup__floor" style={{ top: floor }} />
        {ruler &&
          Array.from({ length: Math.floor(x / (1000 * scale)) + 1 }, (_, metre) => (
            <span
              key={metre}
              className="lineup__mark"
              aria-hidden="true"
              style={{ left: metre * 1000 * scale, top: floor }}
            >
              <span>
                <span className="mk-num">{metre}</span>
                {metre > 0 && ` ${t("common.m")}`}
              </span>
            </span>
          ))}
      </div>
    </div>
  );
}
