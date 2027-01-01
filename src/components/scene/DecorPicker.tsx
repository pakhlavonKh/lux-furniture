// src/components/scene/DecorPicker.tsx — round two-tone swatches. The choice is common to the whole
// site: see lib/decor.ts.
import { useLanguage } from "@/contexts/useLanguageHook";
import { DECORS, setDecor, useDecor, type DecorId } from "@/lib/decor";

interface DecorPickerProps {
  /** Marked decor, when it is not the common one (own decor on a product page → none). */
  value?: DecorId | null;
  onPick?: (id: DecorId) => void;
}

const twoTone = (body: string, front: string) => ({
  background: `linear-gradient(135deg, ${body} 49.2%, ${front} 50.8%)`,
});

export function DecorPicker({ value, onPick }: DecorPickerProps) {
  const { t } = useLanguage();
  const common = useDecor();
  const active = value === undefined ? common.id : value;

  return (
    <div className="decors" role="group" aria-label={t("decor.label")}>
      {DECORS.map((decor) => {
        const name = t(`decor.${decor.id}`);
        return (
          <button
            key={decor.id}
            type="button"
            className="decors__item"
            aria-pressed={active === decor.id}
            aria-label={name}
            title={name}
            onClick={() => {
              setDecor(decor.id);
              onPick?.(decor.id);
            }}
          >
            <span className="decors__swatch" style={twoTone(decor.body, decor.front)} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
