// src/components/common/QuantityInput.tsx — the number between − and +. It looks like plain text
// but can be typed over: forty desks are one number, not thirty-nine clicks.
import { useState } from "react";

interface QuantityInputProps {
  value: number;
  max: number;
  label: string;
  onChange: (quantity: number) => void;
}

export function QuantityInput({ value, max, label, onChange }: QuantityInputProps) {
  // What is being typed; the field may be empty for a moment while the old number is erased.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className="pqty__input"
      aria-label={label}
      value={draft ?? String(value)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 3);
        const next = Math.min(Number(digits), max);
        setDraft(digits && next !== Number(digits) ? String(next) : digits);
        if (next >= 1) onChange(next);
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}
