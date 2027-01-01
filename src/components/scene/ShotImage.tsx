// src/components/scene/ShotImage.tsx — a model from the catalogue at a given scale. The box takes
// exactly the place of the piece (its foot is the bottom of the box); the shadow hangs outside it.
// The customer's own size changes the picture too: a desk gets longer, a cabinet wider or taller.
import type { CSSProperties } from "react";
import type { DecorId } from "@/lib/decor";
import {
  pulledBounds,
  shotBounds,
  shotDensity,
  shotFrame,
  shotSources,
  shotUrl,
  type Shot,
  type ShotView,
} from "@/lib/shots";
import { cn } from "@/lib/utils";

interface ShotImageProps {
  shot: Shot;
  decor: DecorId;
  /** Pixels on the screen per millimetre. */
  scale: number;
  view?: ShotView;
  /** Another size of the same model, mm. */
  width?: number;
  height?: number;
  alt?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** What stays unstretched at each end: a leg or a side panel, mm. */
const END = 230;
export function ShotImage({
  shot,
  decor,
  scale,
  view = "front",
  width,
  height,
  alt = "",
  priority,
  className,
  style,
}: ShotImageProps) {
  const url = shotUrl(shot, decor, view);
  const piece = shotBounds(shot, view);
  const frame = shotFrame(shot, view);
  const box = view === "front" ? pulledBounds(shot, width, height) : piece;
  const lengthens = shot.stretches && Math.abs(box.width - piece.width) > 1;

  // A table gets longer in the middle, anything else is pulled as a whole.
  const fx = lengthens ? 1 : box.width / piece.width;
  const fy = box.height / piece.height;
  const place = {
    left: (frame.x - piece.x) * fx * scale,
    bottom: (frame.y - piece.y) * fy * scale,
    width: (lengthens ? frame.width + box.width - piece.width : frame.width * fx) * scale,
    height: frame.height * fy * scale,
  };

  return (
    <span className={cn("shot", className)} style={{ width: box.width * scale, height: box.height * scale, ...style }}>
      {lengthens ? (
        <LengthenedPicture url={url} place={place} slice={piece.x - frame.x + END} shot={shot} scale={scale} alt={alt} />
      ) : (
        <img
          {...(view === "side" ? shotSources(shot, decor, place.width) : { src: url })}
          alt={alt}
          className="shot__picture"
          style={place}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
        />
      )}
    </span>
  );
}

interface LengthenedPictureProps {
  url: string;
  place: { left: number; bottom: number; width: number; height: number };
  /** Width of the unstretched end with the margin of the picture, mm. */
  slice: number;
  shot: Shot;
  scale: number;
  alt: string;
}

/** Ends of the picture keep their shape, only the middle gets longer or shorter. */
function LengthenedPicture({ url, place, slice, shot, scale, alt }: LengthenedPictureProps) {
  const border = Math.round(slice * scale);
  return (
    <span
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      className="shot__picture"
      style={{
        // Whole pixels: a border picture shows seams between fractions.
        left: Math.round(place.left),
        bottom: Math.round(place.bottom),
        width: Math.round(place.width),
        height: Math.round(place.height),
        borderStyle: "solid",
        borderColor: "transparent",
        borderWidth: `0 ${border}px`,
        borderImage: `url("${url}") 0 ${Math.round(slice * shotDensity(shot))} fill / 0 ${border}px / 0 stretch`,
      }}
    />
  );
}
