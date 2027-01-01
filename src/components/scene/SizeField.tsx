// src/components/scene/SizeField.tsx — millimetres between − and +. The number can be typed: it is
// brought into its limits only when the field is left, so that "3350" can be entered digit by digit.
import { useId, useState } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";

interface SizeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export function SizeField({ label, value, min, max, step = 50, onChange }: SizeFieldProps) {
  const id = useId();
  const { t } = useLanguage();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const button = (sign: 1 | -1) => (
    <button
      type="button"
      className="size-field__step"
      onClick={() => onChange(clamp(value + sign * step))}
      disabled={sign > 0 ? value >= max : value <= min}
      aria-label={`${label}: ${sign > 0 ? "+" : "−"}${step} ${t("common.mm")}`}
    >
      {sign > 0 ? "+" : "−"}
    </button>
  );

  return (
    <div className="size-field">
      <label htmlFor={id}>{label}</label>
      <span className="size-field__box">
        {button(-1)}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="size-field__input mk-num"
          value={draft ?? String(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
            setDraft(digits);
            const next = Number(digits);
            if (next >= min && next <= max) onChange(next);
          }}
          onBlur={() => {
            if (draft) onChange(clamp(Number(draft)));
            setDraft(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        {button(1)}
      </span>
    </div>
  );
}
