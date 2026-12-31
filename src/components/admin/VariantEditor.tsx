import { memo, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ImageUploader } from "./ImageUploader";
import type { ProductVariantData, ProductImage } from "@/lib/api";
import { randomId } from "@/lib/utils";

interface VariantRow extends ProductVariantData {
  _tempId?: string;
}

interface VariantEditorProps {
  variants: VariantRow[];
  onChange: (variants: VariantRow[]) => void;
  basePrice: number;
}

function VariantRowEditor({
  variant,
  index,
  onUpdate,
  onRemove,
}: {
  variant: VariantRow;
  index: number;
  onUpdate: (index: number, patch: Partial<VariantRow>) => void;
  onRemove: (index: number) => void;
}) {
  const { t } = useLanguage();
  const handleImageChange = useCallback(
    (images: ProductImage[]) => {
      onUpdate(index, { image: images[0] || null });
    },
    [index, onUpdate]
  );

  return (
    <div className="variant-row">
      <div className="variant-row-header">
        <span className="variant-title">{t("admin.variantNumber", { number: index + 1 })}</span>

        <button
          type="button"
          onClick={() => onRemove(index)}
          className="variant-remove"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="variant-grid">
        <div className="variant-field">
          <label>{t("admin.sku")} *</label>
          <input
            value={variant.sku}
            onChange={(e) =>
              onUpdate(index, { sku: e.target.value })
            }
            className="variant-input"
          />
        </div>

        <div className="variant-field">
          <label>{t("admin.color")}</label>
          <input
            value={variant.color || ""}
            onChange={(e) =>
              onUpdate(index, { color: e.target.value })
            }
            className="variant-input"
          />
        </div>

        <div className="variant-field">
          <label>{t("admin.size")}</label>
          <input
            value={variant.size || ""}
            onChange={(e) =>
              onUpdate(index, { size: e.target.value })
            }
            className="variant-input"
          />
        </div>

        <div className="variant-field">
          <label>{t("admin.material")}</label>
          <input
            value={variant.material || ""}
            onChange={(e) =>
              onUpdate(index, { material: e.target.value })
            }
            className="variant-input"
          />
        </div>

        <div className="variant-field">
          <label>{t("admin.price")} *</label>
          <input
            type="number"
            value={variant.price}
            onChange={(e) =>
              onUpdate(index, {
                price: Number(e.target.value) || 0,
              })
            }
            className="variant-input"
          />
        </div>

        <div className="variant-field">
          <label>{t("admin.stock")}</label>
          <input
            type="number"
            value={variant.stock}
            onChange={(e) =>
              onUpdate(index, {
                stock: Number(e.target.value) || 0,
              })
            }
            className="variant-input"
          />
        </div>
      </div>

      <div className="variant-bottom">
        <ImageUploader
          images={variant.image ? [variant.image] : []}
          onChange={handleImageChange}
          multiple={false}
          label={t("admin.variantImage")}
        />

        <label className="variant-checkbox">
          <input
            type="checkbox"
            checked={variant.isActive !== false}
            onChange={(e) =>
              onUpdate(index, {
                isActive: e.target.checked,
              })
            }
          />
          {t("admin.active")}
        </label>
      </div>
    </div>
  );
}

const MemoizedVariantRow = memo(VariantRowEditor);

function VariantEditorInner({
  variants,
  onChange,
  basePrice,
}: VariantEditorProps) {
  const { t } = useLanguage();
  const handleUpdate = useCallback(
    (index: number, patch: Partial<VariantRow>) => {
      const next = variants.map((v, i) =>
        i === index ? { ...v, ...patch } : v
      );
      onChange(next);
    },
    [variants, onChange]
  );

  const handleRemove = useCallback(
    (index: number) => {
      onChange(variants.filter((_, i) => i !== index));
    },
    [variants, onChange]
  );

  const handleAdd = useCallback(() => {
    const newVariant: VariantRow = {
      _tempId: randomId(),
      sku: "",
      color: "",
      size: "",
      material: "",
      price: basePrice,
      stock: 0,
      isActive: true,
    };

    onChange([...variants, newVariant]);
  }, [variants, onChange, basePrice]);

  return (
    <div className="variant-editor">
      <div className="variant-header">
        <label className="variant-label">
          {t("admin.variants")} ({variants.length})
        </label>

        <button
          type="button"
          onClick={handleAdd}
          className="variant-add-btn"
        >
          <Plus size={14} />
          {t("admin.addVariant")}
        </button>
      </div>

      {variants.length === 0 ? (
        <div className="variant-empty">
          <p>{t("admin.noVariants")}</p>
          <button type="button" className="admin-btn" onClick={handleAdd}>
            {t("admin.addVariant")}
          </button>
        </div>
      ) : (
        <div className="variant-list">
          {variants.map((variant, i) => (
            <MemoizedVariantRow
              key={variant._tempId || variant.sku || i}
              variant={variant}
              index={i}
              onUpdate={handleUpdate}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export const VariantEditor = memo(VariantEditorInner);
export type { VariantRow };