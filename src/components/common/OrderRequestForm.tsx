// src/components/common/OrderRequestForm.tsx
// Reusable phone-first order & quote request form with validation and honest API status feedback.
import { useEffect, useState } from "react";
import { CheckCircle2, Phone, AlertTriangle, Send } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CustomSelect } from "@/components/common/CustomSelect";
import { apiFetch, ApiError } from "@/lib/api";
import { normalizeUzPhone } from "@/lib/phone";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";

export interface OrderRequestFormProps {
  defaultSubject?: string;
  defaultMessage?: string;
  contextSummary?: string;
  showCompanyField?: boolean;
  onSuccess?: () => void;
}

export function OrderRequestForm({
  defaultSubject = "product-inquiry",
  defaultMessage = "",
  contextSummary,
  showCompanyField = true,
  onSuccess,
}: OrderRequestFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState(defaultMessage);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "offline" | "error">("idle");

  useEffect(() => {
    setSubject(defaultSubject);
  }, [defaultSubject]);

  useEffect(() => {
    if (defaultMessage) setMessage(defaultMessage);
  }, [defaultMessage]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t("contact.nameRequired");
    const trimmedPhone = phone.trim();
    if (!trimmedPhone || (!normalizeUzPhone(trimmedPhone) && trimmedPhone.replace(/\D/g, "").length < 9)) {
      next.phone = t("contact.phoneRequired");
    }
    if (!message.trim() && !contextSummary) {
      next.message = t("contact.messageRequired");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus("submitting");
    const composedMessage = [
      contextSummary ? `[${t("orderRequest.selectedProduct")}]: ${contextSummary}` : "",
      company.trim() ? `[${t("orderRequest.companyOptional")}]: ${company.trim()}` : "",
      message.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await apiFetch("/api/telegram/contact", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizeUzPhone(phone) || phone.trim(),
          email: email.trim() || "no-email@manaku.uz",
          subject,
          message: composedMessage,
        }),
      });
      setStatus("sent");
      setName("");
      setPhone("");
      setEmail("");
      setCompany("");
      setMessage("");
      onSuccess?.();
    } catch (err) {
      if (err instanceof ApiError && err.isUnavailable) {
        setStatus("offline");
      } else {
        setStatus("error");
      }
    }
  };

  return (
    <div className="mk-form">
      <div className="mk-alert mk-alert--info">
        <Phone size={18} style={{ flexShrink: 0, marginTop: 2, color: "var(--mk-primary)" }} />
        <div>
          <strong>{t("contact.phonePriorityTitle")}:</strong>{" "}
          <a href={`tel:${SHOP_PHONE}`} style={{ fontWeight: 700, color: "var(--mk-primary)" }}>
            {SHOP_PHONE_LABEL}
          </a>
          <div style={{ fontSize: "0.8125rem", color: "var(--mk-ink-muted)", marginTop: "0.2rem" }}>
            {t("contact.phonePriorityNote")}
          </div>
        </div>
      </div>

      {contextSummary && (
        <div
          style={{
            padding: "0.75rem 1rem",
            background: "var(--mk-surface)",
            border: "1px solid var(--mk-border)",
            borderRadius: "var(--mk-radius-sm)",
            fontSize: "0.875rem",
          }}
        >
          <span style={{ color: "var(--mk-ink-muted)", fontWeight: 600 }}>
            {t("orderRequest.selectedProduct")}:{" "}
          </span>
          <span>{contextSummary}</span>
        </div>
      )}

      {status === "sent" && (
        <div className="mk-alert mk-alert--success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>{t("contact.submitSuccessTitle")}.</strong> {t("contact.submitSuccessDesc")}
          </div>
        </div>
      )}

      {(status === "offline" || status === "error") && (
        <div className="mk-alert mk-alert--warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            {t("contact.submitOfflineDesc", { phone: SHOP_PHONE_LABEL })}{" "}
            <a href={`tel:${SHOP_PHONE}`} style={{ fontWeight: 700, textDecoration: "underline" }}>
              {SHOP_PHONE_LABEL}
            </a>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mk-form" noValidate>
        <div className="mk-form__row mk-form__row--2">
          <div className="mk-field">
            <label htmlFor="req-name">{t("contact.nameLabel")}</label>
            <input
              id="req-name"
              type="text"
              className={`mk-input ${errors.name ? "is-error" : ""}`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder={t("account.fullNamePlaceholder")}
              required
            />
            {errors.name && <span className="mk-field__error">{errors.name}</span>}
          </div>

          <div className="mk-field">
            <label htmlFor="req-phone">{t("contact.phoneLabel")}</label>
            <input
              id="req-phone"
              type="tel"
              className={`mk-input ${errors.phone ? "is-error" : ""}`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
              }}
              placeholder="+998 90 123 45 67"
              required
            />
            {errors.phone && <span className="mk-field__error">{errors.phone}</span>}
          </div>
        </div>

        <div className="mk-form__row mk-form__row--2">
          {showCompanyField && (
            <div className="mk-field">
              <label htmlFor="req-company">{t("orderRequest.companyOptional")}</label>
              <input
                id="req-company"
                type="text"
                className="mk-input"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
          )}

          <div className="mk-field">
            <label htmlFor="req-email">{t("contact.emailOptional")}</label>
            <input
              id="req-email"
              type="email"
              className="mk-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.uz"
            />
          </div>
        </div>

        <div className="mk-field">
          <label htmlFor="req-subject">{t("contact.subject")}</label>
          <CustomSelect
            id="req-subject"
            variant="field"
            ariaLabel={t("contact.subject")}
            value={subject}
            onChange={setSubject}
            options={[
              { value: "product-inquiry", label: t("contact.subjectOptions.productInquiry") },
              { value: "design-consultation", label: t("contact.subjectOptions.designConsultation") },
              { value: "showroom-visit", label: t("contact.subjectOptions.showroomVisit") },
              { value: "other", label: t("contact.subjectOptions.other") },
            ]}
          />
        </div>

        <div className="mk-field">
          <label htmlFor="req-message">{t("contact.message")}</label>
          <textarea
            id="req-message"
            className={`mk-textarea ${errors.message ? "is-error" : ""}`}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
            }}
          />
          {errors.message && <span className="mk-field__error">{errors.message}</span>}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <button
            type="submit"
            disabled={status === "submitting"}
            className="mk-btn mk-btn--primary"
          >
            <Send size={16} aria-hidden="true" />
            {status === "submitting" ? t("contact.sending") : t("orderRequest.submit")}
          </button>
          <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--outline">
            <Phone size={16} aria-hidden="true" />
            {t("orderRequest.callDirectly")}
          </a>
        </div>
      </form>
    </div>
  );
}
