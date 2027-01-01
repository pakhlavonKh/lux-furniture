// src/components/scene/DecorPicker.tsx — round two-tone swatches. The choice is common to the whole
// site: see lib/decor.ts.
import { useLanguage } from "@/contexts/useLanguageHook";
import { DECORS, setDecor, useDecor, type DecorId } from "@/lib/decor";
import { cn } from "@/lib/utils";

interface DecorPickerProps {
  /** With names next to the swatches. */
  labelled?: boolean;
  /** Marked decor, when it is not the common one (own decor on a product page → none). */
  value?: DecorId | null;
  onPick?: (id: DecorId) => void;
  className?: string;
}

const twoTone = (body: string, front: string) => ({
  background: `linear-gradient(135deg, ${body} 49.2%, ${front} 50.8%)`,
});

export function DecorPicker({ labelled, value, onPick, className }: DecorPickerProps) {
  const { t } = useLanguage();
  const common = useDecor();
  const active = value === undefined ? common.id : value;

  return (
    <div className={cn("decors", labelled && "decors--labelled", className)} role="group" aria-label={t("decor.label")}>
      {DECORS.map((decor) => {
        const name = t(`decor.${decor.id}`);
        return (
          <button
            key={decor.id}
            type="button"
            className="decors__item"
            aria-pressed={active === decor.id}
            aria-label={name}
            title={labelled ? undefined : name}
            onClick={() => {
              setDecor(decor.id);
              onPick?.(decor.id);
            }}
          >
            <span className="decors__swatch" style={twoTone(decor.body, decor.front)} aria-hidden="true" />
            {labelled && <span className="decors__name">{name}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** A swatch without a button: in lists. */
export function DecorSwatch({ body, front }: { body: string; front: string }) {
  return <span className="decors__swatch decors__swatch--small" style={twoTone(body, front)} aria-hidden="true" />;
}
