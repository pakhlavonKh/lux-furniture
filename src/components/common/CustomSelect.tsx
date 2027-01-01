// src/components/common/CustomSelect.tsx — Accessible custom dropdown component (no native browser popup).
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  /** What the closed field says on a phone, where the full text would be cut. */
  short?: string;
}

interface CustomSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  variant?: "pill" | "field";
  className?: string;
}

export function CustomSelect({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  variant = "pill",
  className,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const listboxId = `${id || generatedId}-listbox`;

  const selected = useMemo(
    () => options.find((opt) => opt.value === value) || options[0],
    [options, value]
  );

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const selectOption = (opt: SelectOption) => {
    onChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : 0);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : options.length - 1);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if ((e.key === "Enter" || e.key === " ") && open && activeIndex >= 0) {
      e.preventDefault();
      const target = options[activeIndex];
      if (target) selectOption(target);
    } else if (e.key === "Tab" && open) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "mk-cselect",
        variant === "field" ? "mk-cselect--field" : "mk-cselect--pill",
        open && "is-open",
        className
      )}
    >
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        className="mk-cselect__trigger"
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        <span className={cn("mk-cselect__value", selected?.short && "mk-cselect__value--long")}>
          {selected?.label ?? ""}
        </span>
        {selected?.short && <span className="mk-cselect__value mk-cselect__value--short">{selected.short}</span>}
        <ChevronDown size={15} className="mk-cselect__chevron" aria-hidden="true" />
      </button>

      <ul
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        aria-hidden={!open}
        className={cn("mk-cselect__menu", open && "is-open")}
      >
        {options.map((opt, idx) => {
          const isSelected = opt.value === value;
          const isFocused = open && idx === activeIndex;
          return (
            <li
              key={opt.value}
              role="option"
              aria-selected={isSelected}
              className={cn(
                "mk-cselect__option",
                isSelected && "is-selected",
                isFocused && "is-focused"
              )}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => selectOption(opt)}
            >
              <span className="mk-cselect__option-label">{opt.label}</span>
              {isSelected && <Check size={14} className="mk-cselect__check" aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
