// src/components/forms/PhoneInput.tsx — phone field with a fixed +998 prefix and a
// "90 123 45 67" mask. The value is the 9 national digits; paste/autofill of a full
// number ("+998 90 …", "998…") works too.
import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { formatNational, nationalDigits, UZ_PREFIX } from "@/lib/phone";

type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">;

interface PhoneInputProps extends NativeProps {
  value: string;
  onValueChange: (digits: string) => void;
  /** Classes of the outer box (it carries the border/background of the host form). */
  className?: string;
  invalid?: boolean;
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { value, onValueChange, className, invalid, placeholder = "90 123 45 67", ...rest },
  ref
) {
  return (
    <div className={cn("phone-input", invalid && "is-invalid", className)}>
      <span className="phone-input__prefix" aria-hidden="true">
        {UZ_PREFIX}
      </span>
      <input
        ref={ref}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        aria-invalid={invalid || undefined}
        placeholder={placeholder}
        {...rest}
        value={formatNational(value)}
        onChange={(e) => {
          const raw = e.target.value;
          let next = nationalDigits(raw);
          // Backspace over a space leaves the digits unchanged: drop the digit before it.
          if (next === value && raw.length < formatNational(value).length) next = value.slice(0, -1);
          onValueChange(next);
        }}
      />
    </div>
  );
});
