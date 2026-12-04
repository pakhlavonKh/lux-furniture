// src/components/common/OrderRequestModal.tsx
import { useEffect } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { OrderRequestForm } from "./OrderRequestForm";

interface OrderRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultMessage?: string;
  contextSummary?: string;
}

export function OrderRequestModal({
  isOpen,
  onClose,
  defaultSubject,
  defaultMessage,
  contextSummary,
}: OrderRequestModalProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="mk-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-request-modal-title"
      onClick={onClose}
    >
      <div className="mk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mk-modal__head">
          <div>
            <h2 id="order-request-modal-title" className="mk-h3">
              {t("orderRequest.modalTitle")}
            </h2>
          </div>
          <button
            type="button"
            className="mk-modal__close"
            onClick={onClose}
            aria-label={t("common.close")}
          >
            <X size={18} />
          </button>
        </div>

        <OrderRequestForm
          defaultSubject={defaultSubject}
          defaultMessage={defaultMessage}
          contextSummary={contextSummary}
        />
      </div>
    </div>
  );
}
