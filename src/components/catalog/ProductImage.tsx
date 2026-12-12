// src/components/catalog/ProductImage.tsx
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/brand/BrandMark";

interface ProductImageProps {
  src?: string;
  alt: string;
  /** Text for the placeholder, usually the series name ("ALTO"). */
  label?: string;
  className?: string;
  /** First images on screen should load eagerly; everything else lazily. */
  priority?: boolean;
}

/**
 * Product photo with a branded placeholder for products that have no photo yet
 * (or whose photo fails to load) — never a broken-image icon.
 */
export function ProductImage({ src, alt, label, className, priority = false }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={cn("pimage pimage--placeholder", className)} role="img" aria-label={alt}>
        <BrandMark className="pimage__mark" />
        {label && <span className="pimage__label">{label}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn("pimage", className)}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
