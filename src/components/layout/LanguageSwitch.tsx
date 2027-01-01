// src/components/layout/LanguageSwitch.tsx — three languages in a row, or in the header only the
// current one with the others behind it.
import { useEffect, useRef, useState } from "react";
import type { Language } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/useLanguageHook";
import { cn } from "@/lib/utils";

const LANGUAGES: { id: Language; short: string; name: string }[] = [
  { id: "ru", short: "Ру", name: "Русский" },
  { id: "uz", short: "Uz", name: "Oʻzbekcha" },
  { id: "en", short: "En", name: "English" },
];

export function LanguageSwitch({ short, className }: { short?: boolean; className?: string }) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choice = LANGUAGES.map(({ id, name }) => (
    <button
      key={id}
      type="button"
      lang={id}
      className="mk-lang__item"
      aria-pressed={language === id}
      onClick={() => {
        setLanguage(id);
        setOpen(false);
      }}
    >
      {name}
    </button>
  ));

  if (!short) {
    return (
      <div className={cn("mk-lang", className)} role="group" aria-label={t("header.language")}>
        {choice}
      </div>
    );
  }
  const current = LANGUAGES.find(({ id }) => id === language)!;
  return (
    <div ref={ref} className={cn("mk-lang mk-lang--short", className)}>
      <button
        type="button"
        className="mk-header__icon"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {current.short}
        <span className="mk-visually-hidden">{` ${t("header.language")}: ${current.name}`}</span>
      </button>
      {open && (
        <div className="mk-lang__list" role="group" aria-label={t("header.language")}>
          {choice}
        </div>
      )}
    </div>
  );
}
