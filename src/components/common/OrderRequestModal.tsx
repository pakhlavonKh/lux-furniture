// src/components/common/OrderRequestModal.tsx — the request form over the page.
import { useRef } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useModalFocus } from "@/hooks/useModalFocus";
import { RequestForm } from "./RequestForm";

interface OrderRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** What is asked about; shown above the form and sent with it. */
  contextSummary?: string;
  withFile?: boolean;
}

export function OrderRequestModal({ isOpen, onClose, title, contextSummary, withFile }: OrderRequestModalProps) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocus(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="mk-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      // A press that began inside (selecting the text of a field) does not close the form.
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div ref={dialogRef} className="mk-modal">
        <div className="mk-modal__head">
          <h2 id="request-modal-title" className="mk-h2 mk-h2--small">
            {title ?? t("request.title")}
          </h2>
          <button type="button" className="mk-modal__close" onClick={onClose} aria-label={t("common.close")}>
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        {contextSummary && <p className="request-context">{contextSummary}</p>}
        <RequestForm context={contextSummary} withFile={withFile} />
      </div>
    </div>
  );
}
