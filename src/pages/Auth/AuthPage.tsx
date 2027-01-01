// src/pages/Auth/AuthPage.tsx — customer sign-in and sign-up (/login, /signup).
import { forwardRef, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { readCart } from "@/lib/cart";
import { apiErrorCode, apiErrorText } from "@/lib/apiErrors";
import { hasSession, loginRequest, registerRequest, safeRedirect, saveSession } from "@/lib/auth";
import { isCompletePhone, toE164 } from "@/lib/phone";
import { pageSeo } from "@/lib/seo";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "./auth.css";

type Mode = "login" | "signup";
type FieldName = "name" | "phone" | "email" | "password";

function Field({
  id,
  label,
  aside,
  error,
  children,
}: {
  id: string;
  label: string;
  aside?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="mk-field">
      <div className="auth__label">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      {children}
      {error && (
        <p id={`${id}-msg`} className="mk-field__error">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AuthPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<Mode>(location.pathname.startsWith("/signup") ? "signup" : "login");
  const [useEmail, setUseEmail] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState<{ text: string; code?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refs = {
    name: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  };

  const params = new URLSearchParams(location.search);
  const redirect = safeRedirect(params.get("redirect"));
  const cartHasItems = readCart().length > 0;
  const isSignup = mode === "signup";

  useEffect(() => {
    if (hasSession()) navigate(redirect || "/account", { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setFormError(null);
    setShowForgot(false);
    if (next === "signup") setUseEmail(false);
    const url = `/${next}${location.search}`;
    window.history.replaceState(window.history.state, "", url);
    window.setTimeout(() => (next === "signup" ? refs.name : refs.phone).current?.focus(), 60);
  };

  const validate = (): Partial<Record<FieldName, string>> => {
    const next: Partial<Record<FieldName, string>> = {};
    if (isSignup && name.trim().length < 2) next.name = t("auth.errors.nameRequired");
    if (useEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = t("auth.errors.emailInvalid");
    } else if (!isCompletePhone(phone)) {
      next.phone = t("auth.errors.phoneIncomplete");
    }
    if (password.length < 6) next.password = t("auth.errors.passwordShort");
    return next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    const found = validate();
    setErrors(found);
    const first = (["name", "phone", "email", "password"] as FieldName[]).find((f) => found[f]);
    if (first) {
      refs[first].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = isSignup
        ? await registerRequest({ name: name.trim(), phone: toE164(phone), password })
        : await loginRequest(useEmail ? { email: email.trim(), password } : { phone: toE164(phone), password });

      saveSession(res.token, res.user);
      queryClient.removeQueries();
      toast.success(
        isSignup ? t("auth.welcome") : t("auth.welcomeBack", { name: res.user.name.split(" ")[0] || "" })
      );
      navigate(res.user.is_admin ? "/admin" : redirect || (cartHasItems ? "/checkout" : "/account"), {
        replace: true,
      });
    } catch (error) {
      setFormError({ text: apiErrorText(error, t), code: apiErrorCode(error) });
    } finally {
      setSubmitting(false);
    }
  };

  const describedBy = (field: FieldName) => (errors[field] ? `auth-${field}-msg` : undefined);

  return (
    <Layout>
      <SEO {...pageSeo(isSignup ? "/signup" : "/login", t)} />

      <div className="auth">
        <section className="mk-scene auth__scene">
          <h1 className="mk-h1">{isSignup ? t("auth.signupTitle") : t("auth.loginTitle")}</h1>
          <p className="mk-lead">{isSignup ? t("auth.signupSubtitle") : t("auth.loginSubtitle")}</p>
        </section>

        <div className="auth__panel">
          <form className="mk-form" onSubmit={onSubmit} noValidate>
            {isSignup && (
              <Field id="auth-name" label={t("auth.name")} error={errors.name}>
                <input
                  ref={refs.name}
                  id="auth-name"
                  className="mk-input"
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  placeholder={t("auth.namePlaceholder")}
                  value={name}
                  maxLength={100}
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={describedBy("name")}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                  }}
                />
              </Field>
            )}

            {useEmail ? (
              <Field
                id="auth-email"
                label={t("auth.email")}
                error={errors.email}
                aside={
                  <button type="button" className="mk-link" onClick={() => setUseEmail(false)}>
                    {t("auth.usePhone")}
                  </button>
                }
              >
                <input
                  ref={refs.email}
                  id="auth-email"
                  className="mk-input"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  enterKeyHint="next"
                  placeholder="name@example.com"
                  value={email}
                  aria-invalid={Boolean(errors.email) || undefined}
                  aria-describedby={describedBy("email")}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
                  }}
                />
              </Field>
            ) : (
              <Field
                id="auth-phone"
                label={t("auth.phone")}
                error={errors.phone}
                aside={
                  !isSignup && (
                    <button type="button" className="mk-link" onClick={() => setUseEmail(true)}>
                      {t("auth.useEmail")}
                    </button>
                  )
                }
              >
                <PhoneInput
                  ref={refs.phone}
                  id="auth-phone"
                  enterKeyHint="next"
                  value={phone}
                  invalid={Boolean(errors.phone)}
                  aria-describedby={describedBy("phone")}
                  onValueChange={(digits) => {
                    setPhone(digits);
                    if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                />
              </Field>
            )}

            <Field
              id="auth-password"
              label={isSignup ? t("auth.passwordNew") : t("auth.password")}
              error={errors.password}
              aside={
                !isSignup && (
                  <button
                    type="button"
                    className="mk-link"
                    aria-expanded={showForgot}
                    onClick={() => setShowForgot((v) => !v)}
                  >
                    {t("auth.forgot")}
                  </button>
                )
              }
            >
              <PasswordInput
                ref={refs.password}
                id="auth-password"
                isNew={isSignup}
                value={password}
                invalid={Boolean(errors.password)}
                describedBy={describedBy("password")}
                onChange={(value) => {
                  setPassword(value);
                  if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
                }}
              />
            </Field>

            {showForgot && !isSignup && (
              <p className="mk-muted">
                {t("auth.forgotText")}{" "}
                <a href={`tel:${SHOP_PHONE}`} className="auth__phone">
                  {SHOP_PHONE_LABEL}
                </a>
              </p>
            )}

            {formError && (
              <div className="mk-alert mk-alert--warning" role="alert">
                <p>
                  {formError.text}{" "}
                  {formError.code === "PHONE_TAKEN" && (
                    <button type="button" className="mk-link" onClick={() => switchMode("login")}>
                      {t("auth.submitLogin")}
                    </button>
                  )}
                </p>
              </div>
            )}

            <button
              type="submit"
              className="mk-btn mk-btn--primary mk-btn--large"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? t("common.loading") : isSignup ? t("auth.submitSignup") : t("auth.submitLogin")}
            </button>
          </form>

          <p className="auth__switch">
            <button
              type="button"
              className="mk-link"
              onClick={() => switchMode(isSignup ? "login" : "signup")}
              disabled={submitting}
            >
              {isSignup ? t("auth.toLogin") : t("auth.toSignup")}
            </button>
          </p>
        </div>
      </div>
    </Layout>
  );
}

interface PasswordInputProps {
  id: string;
  isNew: boolean;
  value: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
}

/** A password that can be looked at while it is typed. */
const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { id, isNew, value, invalid, describedBy, onChange },
  ref
) {
  const { t } = useLanguage();
  const [shown, setShown] = useState(false);
  return (
    <div className="auth__password">
      <input
        ref={ref}
        id={id}
        className="mk-input"
        type={shown ? "text" : "password"}
        autoComplete={isNew ? "new-password" : "current-password"}
        enterKeyHint="go"
        placeholder={isNew ? t("auth.passwordHint") : ""}
        value={value}
        maxLength={128}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="auth__eye"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? t("auth.hidePassword") : t("auth.showPassword")}
        aria-pressed={shown}
      >
        {shown ? <EyeOff size={22} aria-hidden="true" /> : <Eye size={22} aria-hidden="true" />}
      </button>
    </div>
  );
});
