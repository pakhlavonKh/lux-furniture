// src/components/catalog/TypePicture.tsx — a small model of each furniture type. All of them are on
// one sheet and in one scale, so a wardrobe is as much taller than a desk as it is in life.
import sheet from "@/assets/scene/types.webp";
import type { FurnitureTypeId } from "@/data/furnitureTypes";
import { DENSITY, FOOT, PLACES, SHEET_WIDTH, SIDE, TOP, typeWidth } from "@/data/typeSheet";

export function TypePicture({ type, scale }: { type: FurnitureTypeId; scale: number }) {
  const [x, y, width, height] = PLACES[type];
  const zoom = scale / DENSITY;
  return (
    <span
      className="type-pic"
      aria-hidden="true"
      style={{ width: typeWidth(type) * scale, height: (height / DENSITY - FOOT - TOP) * scale }}
    >
      <span
        className="type-pic__sheet"
        style={{
          left: -SIDE * scale,
          bottom: -FOOT * scale,
          width: width * zoom,
          height: height * zoom,
          backgroundImage: `url(${sheet})`,
          backgroundPosition: `${-x * zoom}px ${-y * zoom}px`,
          backgroundSize: `${SHEET_WIDTH * zoom}px auto`,
        }}
      />
    </span>
  );
}
