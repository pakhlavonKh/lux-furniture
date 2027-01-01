// src/components/common/RequestForm.tsx — a request to the manager: name, phone and, when needed, a
// message, a file or the models of the calculation. "Sent" is said only when the shop has it.
import { useEffect, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Plus, Upload, X } from "lucide-react";
import elephant from "@/assets/scene/elephant-white.svg";
import { useLanguage } from "@/contexts/useLanguageHook";
import { createLead, type LeadItem } from "@/lib/api";
import { apiErrorCode, apiErrorText } from "@/lib/apiErrors";
import { normalizeContactPhone } from "@/lib/phone";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./request-form.css";

const MAX_FILES = 3;
const MAX_FILE_MB = 10;
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.xls,.xlsx,.csv,.doc,.docx,.txt,.dwg,.dxf";

type Subject = "product-inquiry" | "design-consultation" | "showroom-visit" | "other";
type FieldName = "name" | "phone" | "message" | "files";

interface RequestFormProps {
  subject?: Subject;
  /** What the request is about: the manager reads it above the message. */
  context?: string;
  /** Models of the calculation. */
  items?: LeadItem[];
  /** Off, on, or something the request cannot do without. */
  message?: false | "optional" | "required";
  messageLabel?: string;
  /** Without a name the manager asks for it on the telephone. */
  withName?: boolean;
  defaultMessage?: string;
  withFile?: boolean;
  withCompany?: boolean;
  submitLabel?: string;
  /** A line under the button. */
  note?: ReactNode;
  onSent?: () => void;
}

export function RequestForm({
  subject = "product-inquiry",
  context,
  items,
  message: messageMode = "optional",
  messageLabel,
  withName = true,
  defaultMessage = "",
  withFile,
  withCompany,
  submitLabel,
  note,
  onSent,
}: RequestFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState(defaultMessage);
  const [files, setFiles] = useState<File[]>([]);
  const [isOver, setIsOver] = useState(false);
  /** What is not required waits behind a button. */
  const [writing, setWriting] = useState(messageMode === "required" || Boolean(defaultMessage));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  /** Why the request was refused, when it is something the customer can fix. */
  const [refusal, setRefusal] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);

  // On a phone the answer may be off the screen: bring it into view.
  useEffect(() => {
    if (status !== "sent" && status !== "failed") return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    result.current?.scrollIntoView?.({ behavior: calm ? "auto" : "smooth", block: "center" });
    result.current?.focus({ preventScroll: true });
  }, [status]);

  const setError = (field: FieldName, text?: string) => setErrors((prev) => ({ ...prev, [field]: text }));

  const addFiles = (list: FileList | null) => {
    const next = [...files, ...Array.from(list ?? [])];
    const allowed = ACCEPT.split(",");
    if (next.some((f) => !allowed.some((ext) => f.name.toLowerCase().endsWith(ext)))) {
      setError("files", t("errors.codes.FILE_TYPE_NOT_ALLOWED"));
    } else if (next.some((f) => f.size > MAX_FILE_MB * 1024 * 1024)) {
      setError("files", t("errors.codes.FILE_TOO_LARGE"));
    } else if (next.length > MAX_FILES) {
      setError("files", t("errors.codes.TOO_MANY_FILES"));
    } else {
      setFiles(next);
      setError("files");
    }
  };

  const validate = () => {
    const next: Partial<Record<FieldName, string>> = {};
    if (withName && !name.trim()) next.name = t("request.nameRequired");
    if (!phone.trim()) next.phone = t("request.phoneRequired");
    else if (!normalizeContactPhone(phone)) next.phone = t("request.phoneInvalid");
    const empty = !message.trim() && !context && !items?.length && files.length === 0;
    if (messageMode === "required" && empty) next.message = t("request.messageRequired");
    setErrors(next);
    const first = (["name", "phone", "message"] as const).find((field) => next[field]);
    if (first) form.current?.querySelector<HTMLElement>(`#request-${first}`)?.focus();
    return !first;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending" || !validate()) return;
    setStatus("sending");
    setRefusal("");
    const text = [context, company.trim() && `${t("request.company")}: ${company.trim()}`, message.trim()]
      .filter(Boolean)
      .join("\n\n");
    try {
      await createLead(
        {
          name: name.trim() || t("request.noName"),
          phone: normalizeContactPhone(phone) ?? phone.trim(),
          subject,
          // A name and a phone alone mean "call me back".
          message: text || (items?.length || files.length ? "" : t("request.callMe")),
          items: items?.length ? items : undefined,
        },
        files
      );
      setStatus("sent");
      onSent?.();
    } catch (error) {
      const code = apiErrorCode(error);
      if (code && code !== "LEAD_NOT_ACCEPTED") setRefusal(apiErrorText(error, t));
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="request-sent">
        <h3 className="mk-h2 mk-h2--small">{t("request.sentTitle")}</h3>
        <p>{t("request.sentText")}</p>
        <img src={elephant} alt="" />
      </div>
    );
  }

  const errorOf = (field: FieldName) =>
    errors[field] && (
      <span id={`request-${field}-error`} className="mk-field__error" role={field === "files" ? "alert" : undefined}>
        {errors[field]}
      </span>
    );
  const invalid = (field: FieldName) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `request-${field}-error` } : {};

  return (
    <form ref={form} className="mk-form" onSubmit={submit} noValidate>
      {status === "failed" && (
        <div ref={result} tabIndex={-1} role="alert" className="mk-alert mk-alert--warning">
          <p>
            {refusal || t("request.failed")} <a href={`tel:${SHOP_PHONE}`}>{SHOP_PHONE_LABEL}</a>
          </p>
        </div>
      )}

      {withName && (
        <div className="mk-field">
          <label htmlFor="request-name">{t("request.name")}</label>
          <input
            id="request-name"
            type="text"
            autoComplete="name"
            className="mk-input"
            {...invalid("name")}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("name");
            }}
          />
          {errorOf("name")}
        </div>
      )}

      <div className="mk-field">
        <label htmlFor="request-phone">{t("request.phone")}</label>
        <input
          id="request-phone"
          type="tel"
          autoComplete="tel"
          className="mk-input"
          placeholder="+998 90 123 45 67"
          {...invalid("phone")}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError("phone");
          }}
        />
        {errorOf("phone")}
      </div>

      {withCompany && (
        <div className="mk-field">
          <label htmlFor="request-company">{t("request.company")}</label>
          <input
            id="request-company"
            type="text"
            autoComplete="organization"
            className="mk-input"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
      )}

      {messageMode && !writing && (
        <button type="button" className="request-more" onClick={() => setWriting(true)}>
          <Plus size={20} aria-hidden="true" />
          {messageLabel ?? t("request.message")}
        </button>
      )}
      {messageMode && writing && (
        <div className="mk-field">
          <label htmlFor="request-message">{messageLabel ?? t("request.message")}</label>
          <textarea
            id="request-message"
            rows={3}
            autoFocus={messageMode === "optional" && !defaultMessage}
            className="mk-textarea"
            {...invalid("message")}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError("message");
            }}
          />
          {errorOf("message")}
        </div>
      )}

      {withFile && (
        <div className="mk-field">
          {files.map((file, i) => (
            <p key={`${file.name}-${i}`} className="request-file">
              <span>{file.name}</span>
              <button
                type="button"
                className="mk-modal__close request-file__remove"
                onClick={() => setFiles(files.filter((_, n) => n !== i))}
                aria-label={t("request.removeFile", { name: file.name })}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </p>
          ))}
          {files.length < MAX_FILES && (
            <label
              className={cn("mk-file", isOver && "is-over")}
              onDragOver={(e: DragEvent) => {
                e.preventDefault();
                setIsOver(true);
              }}
              onDragLeave={() => setIsOver(false)}
              onDrop={(e: DragEvent) => {
                e.preventDefault();
                setIsOver(false);
                addFiles(e.dataTransfer.files);
              }}
            >
              <Upload size={22} aria-hidden="true" />
              <span>
                <b>{t("request.file")}</b>, {t("request.fileHint")}
              </span>
              <input
                type="file"
                multiple
                accept={ACCEPT}
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          {errorOf("files")}
        </div>
      )}

      <button type="submit" className="mk-btn mk-btn--primary mk-btn--large" disabled={status === "sending"}>
        {status === "sending" ? t("request.sending") : (submitLabel ?? t("request.submit"))}
      </button>
      {note && <p className="mk-muted">{note}</p>}
    </form>
  );
}
