// src/components/catalog/ProductPicture.tsx — the picture of a product wherever it is shown: the
// studio shot in the chosen decor; for a model added later, the photo uploaded with it; otherwise a
// drawing of its type.
import { useState } from "react";
import { ShotImage } from "@/components/scene/ShotImage";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import { uploadedPhotos } from "@/lib/catalog";
import { useDecor, type DecorId } from "@/lib/decor";
import { dimensionsOf, pulledBounds, shotOf } from "@/lib/shots";
import { FurnitureIcon } from "./FurnitureIcon";

interface ProductPictureProps {
  product: { slug: string; images?: { url: string; isPrimary?: boolean }[]; subcategory?: string };
  /** Size of the variant: "1600*900*750", and its article. */
  size?: string;
  sku?: string;
  /** Pixels per millimetre. Without it the piece is fitted into the box below. */
  scale?: number;
  maxWidth: number;
  maxHeight: number;
  /** Another width of the same model, mm. */
  width?: number;
  /** Decor of an order line; the one chosen on the site by default. */
  decor?: DecorId;
  alt?: string;
  priority?: boolean;
}

export function ProductPicture({
  product,
  size,
  sku,
  scale,
  maxWidth,
  maxHeight,
  width,
  decor,
  alt = "",
  priority,
}: ProductPictureProps) {
  const common = useDecor();
  const [broken, setBroken] = useState<string>();
  const shot = shotOf(product.slug, size, sku);

  if (shot) {
    const real = width ?? dimensionsOf(product, size)?.width;
    const box = pulledBounds(shot, real);
    const fit = scale ?? Math.min(maxWidth / box.width, maxHeight / box.height);
    return (
      <ShotImage shot={shot} decor={decor ?? common.id} scale={fit} width={real} alt={alt} priority={priority} />
    );
  }

  const photo = uploadedPhotos(product)[0];
  if (photo && photo !== broken) {
    return (
      <img
        src={photo}
        alt={alt}
        className="product-photo"
        style={{ width: maxWidth, height: maxHeight }}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setBroken(photo)}
      />
    );
  }

  return (
    <span
      className="product-drawing"
      style={{ width: maxWidth, height: maxHeight }}
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
    >
      <FurnitureIcon type={typeOfSubcategory(product.subcategory)?.id ?? "all"} />
    </span>
  );
}
