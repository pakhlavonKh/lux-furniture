import { useState, useEffect } from "react";
import { type ProductVariantData } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ProductVariantSelectorProps {
  variants?: ProductVariantData[];
  onVariantSelect?: (variant: ProductVariantData | null) => void;
  selectedVariantSku?: string | null;
  className?: string;
}

export function ProductVariantSelector({
  variants,
  onVariantSelect,
  selectedVariantSku,
  className,
}: ProductVariantSelectorProps) {
  const [selectedSku, setSelectedSku] = useState<string | null>(() => {
    return (
      selectedVariantSku ||
      variants?.find((variant) => variant.isActive !== false)?.sku ||
      variants?.[0]?.sku ||
      null
    );
  });

  useEffect(() => {
    if (selectedVariantSku) {
      setSelectedSku(selectedVariantSku);
    }
  }, [selectedVariantSku]);

  useEffect(() => {
    if (!variants || variants.length === 0) {
      onVariantSelect?.(null);
      return;
    }
    const selectedVariant =
      variants.find((variant) => variant.sku === selectedSku) ||
      variants.find((variant) => variant.isActive !== false) ||
      variants[0];

    if (selectedVariant) {
      onVariantSelect?.(selectedVariant);
    }
  }, [selectedSku, variants, onVariantSelect]);

  const handleVariantClick = (variantSku: string) => {
    setSelectedSku(variantSku);
  };

  if (!variants || variants.length === 0) {
    return null;
  }

  return (
    <div className={cn("variant-selector", className)}>
      <div className="variant-group">
        <label className="variant-label">Variants</label>
        <div className="variant-options variant-options--stacked">
          {variants.map((variant) => {
            const isSelected = selectedSku === variant.sku;
            const isDisabled = variant.isActive === false;

            return (
              <button
                key={variant.sku}
                type="button"
                onClick={() => !isDisabled && handleVariantClick(variant.sku)}
                className={cn(
                  "variant-button variant-button--card",
                  isSelected && "selected",
                  isDisabled && "variant-button--disabled"
                )}
                title={variant.sku}
                disabled={isDisabled}
              >
                <span className="variant-button__headline">
                  <span className="variant-sku">{variant.sku}</span>
                  {variant.stock !== undefined && (
                    <span className="variant-stock">{variant.stock} in stock</span>
                  )}
                </span>
                <span className="variant-button__meta">
                  {[variant.color, variant.size, variant.material]
                    .filter(Boolean)
                    .join(" • ") || "Default variant"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
