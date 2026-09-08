import { useState, useEffect } from "react";
import { type ProductVariantData } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Map common color names (from product data) to CSS-compatible values */
const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a",
  white: "#f5f5f5",
  gray: "#9e9e9e",
  grey: "#9e9e9e",
  brown: "#7b5b3a",
  beige: "#d4c5a9",
  cream: "#fffdd0",
  red: "#c0392b",
  blue: "#2980b9",
  green: "#27ae60",
  yellow: "#f1c40f",
  orange: "#e67e22",
  pink: "#e91e8a",
  purple: "#8e44ad",
  navy: "#1b2838",
  walnut: "#5c4033",
  oak: "#c2a66b",
  natural: "#d2b48c",
  ivory: "#fffff0",
  charcoal: "#36454f",
  sand: "#c2b280",
  taupe: "#483c32",
  anthracite: "#383838",
  graphite: "#4a4a4a",
  silver: "#c0c0c0",
  gold: "#d4a843",
  teal: "#008080",
  burgundy: "#800020",
  olive: "#808000",
  chocolate: "#7b3f00",
  espresso: "#3c1414",
  ash: "#b2beb5",
  slate: "#708090",
  midnight: "#191970",
  copper: "#b87333",
  mahogany: "#c04000",
  pearl: "#eae0c8",
};

function resolveColor(colorName?: string): string {
  if (!colorName) return "#ccc";
  const key = colorName.toLowerCase().trim();
  if (COLOR_MAP[key]) return COLOR_MAP[key];
  // If the value is already a valid CSS color (hex, rgb, hsl), use it directly
  if (/^(#|rgb|hsl)/.test(key)) return key;
  return "#ccc";
}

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

  // Only show if at least one variant has a color
  const hasColors = variants.some((v) => v.color);

  return (
    <div className={cn("variant-selector", className)}>
      <div className="variant-group">
        {hasColors && (
          <label className="variant-label">Color</label>
        )}
        <div className="variant-options variant-options--colors">
          {variants.map((variant) => {
            const isSelected = selectedSku === variant.sku;
            const isDisabled = variant.isActive === false;
            const colorValue = resolveColor(variant.color);
            const colorLabel = variant.color || "Default";

            return (
              <button
                key={variant.sku}
                type="button"
                onClick={() => !isDisabled && handleVariantClick(variant.sku)}
                className={cn(
                  "variant-color-circle",
                  isSelected && "selected",
                  isDisabled && "variant-color-circle--disabled"
                )}
                title={colorLabel}
                aria-label={`${colorLabel}${isSelected ? " (selected)" : ""}`}
                disabled={isDisabled}
              >
                <span
                  className="variant-color-circle__swatch"
                  style={{ backgroundColor: colorValue }}
                />
                {isSelected && (
                  <span className="variant-color-circle__check">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2.5 6L5 8.5L9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

