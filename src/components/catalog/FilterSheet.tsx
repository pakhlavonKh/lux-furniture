// src/components/catalog/FilterSheet.tsx — everything the list can be narrowed by, out of sight until
// it is asked for.
import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useModalFocus } from "@/hooks/useModalFocus";
import "./filter-sheet.css";

export interface FilterGroup {
  id: string;
  title: string;
  value: string;
  options: { value: string; label: string }[];
  onChoose: (value: string) => void;
}

interface FilterSheetProps {
  groups: FilterGroup[];
  /** "Show 14 models". */
  done: ReactNode;
  onClear?: () => void;
  onClose: () => void;
  /** Under the groups. */
  children?: ReactNode;
}

export function FilterSheet({ groups, done, onClear, onClose, children }: FilterSheetProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  useModalFocus(true, ref, onClose);

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="sheet__panel" role="dialog" aria-modal="true" aria-label={t("catalog.filter")}>
        <div className="sheet__head">
          <h2 className="mk-h2 mk-h2--small">{t("catalog.filter")}</h2>
          <button type="button" className="mk-modal__close" aria-label={t("common.close")} onClick={onClose}>
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        {groups.map((group) => (
          <div key={group.id} role="group" aria-label={group.title}>
            <h3 className="sheet__title">{group.title}</h3>
            <div className="mk-chips">
              {group.options.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  className="mk-chip"
                  aria-pressed={group.value === value}
                  onClick={() => group.onChoose(group.value === value ? "" : value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {children && <div>{children}</div>}
        <div className="sheet__foot">
          <button type="button" className="mk-btn mk-btn--primary" onClick={onClose}>
            {done}
          </button>
          {onClear && (
            <button type="button" className="mk-link" onClick={onClear}>
              {t("catalog.clearFilters")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
