// src/pages/Auth/AuthPage.tsx — Customer sign-in and sign-up (/login, /signup), matching Admin auth style.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff, LogIn, Phone, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { useLanguage } from "@/contexts/useLanguageHook";
import { readCart } from "@/lib/cart";
import { apiErrorCode, apiErrorText } from "@/lib/apiErrors";
import { hasSession, loginRequest, registerRequest, safeRedirect, saveSession } from "@/lib/auth";
import { isCompletePhone, toE164 } from "@/lib/phone";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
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
    <div className={cn("cauth-field", error && "has-error")}>
      <div className="cauth-field__head">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="cauth-field__error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function AuthPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();

  const [mode, setMode] = useState<Mode>(location.pathname.startsWith("/signup") ? "signup" : "login");
  const [useEmail, setUseEmail] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="cauth-page">
      <SEO
        title={isSignup ? t("auth.seoSignupTitle") : t("auth.seoLoginTitle")}
        description={t("auth.seoDescription")}
        url={`${SITE_URL}/${mode}`}
      />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="cauth-wrapper"
      >
        <div className="cauth-logo">
          <h1>Manaku</h1>
          <p>{isSignup ? t("auth.signupSubtitle") : t("auth.loginSubtitle")}</p>
        </div>

        <div className="cauth-card">
          <h2 className="cauth-title">{isSignup ? t("auth.signupTitle") : t("auth.loginTitle")}</h2>

          <form onSubmit={onSubmit} noValidate>
            {isSignup && (
              <Field id="auth-name" label={t("auth.name")} error={errors.name}>
                <input
                  ref={refs.name}
                  id="auth-name"
                  className="cauth-input"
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
                  <button type="button" className="cauth-inline-link" onClick={() => setUseEmail(false)}>
                    {t("auth.usePhone")}
                  </button>
                }
              >
                <input
                  ref={refs.email}
                  id="auth-email"
                  className="cauth-input"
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
                    <button type="button" className="cauth-inline-link" onClick={() => setUseEmail(true)}>
                      {t("auth.useEmail")}
                    </button>
                  )
                }
              >
                <PhoneInput
                  ref={refs.phone}
                  id="auth-phone"
                  className="cauth-input cauth-input--phone"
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
                    className="cauth-inline-link"
                    aria-expanded={showForgot}
                    onClick={() => setShowForgot((v) => !v)}
                  >
                    {t("auth.forgot")}
                  </button>
                )
              }
            >
              <div className={cn("cauth-password", errors.password && "is-invalid")}>
                <input
                  ref={refs.password}
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  enterKeyHint="go"
                  placeholder={isSignup ? t("auth.passwordHint") : ""}
                  value={password}
                  maxLength={128}
                  aria-invalid={Boolean(errors.password) || undefined}
                  aria-describedby={describedBy("password")}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
                  }}
                />
                <button
                  type="button"
                  className="cauth-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </Field>

            {showForgot && !isSignup && (
              <p className="cauth-note">
                {t("auth.forgotText")}{" "}
                <a href={`tel:${SHOP_PHONE}`} className="cauth-note__phone">
                  <Phone size={13} aria-hidden="true" />
                  {SHOP_PHONE_LABEL}
                </a>
              </p>
            )}

            {formError && (
              <p className="cauth-alert" role="alert">
                {formError.text}
                {formError.code === "PHONE_TAKEN" && (
                  <button type="button" className="cauth-alert__action" onClick={() => switchMode("login")}>
                    {t("auth.submitLogin")}
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                )}
              </p>
            )}

            <button type="submit" className="cauth-submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <span className="cauth-spinner" aria-hidden="true" />
              ) : (
                <>
                  {isSignup ? <UserPlus size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
                  {isSignup ? t("auth.submitSignup") : t("auth.submitLogin")}
                </>
              )}
            </button>
          </form>

          <div className="cauth-switch">
            <button type="button" onClick={() => switchMode(isSignup ? "login" : "signup")} disabled={submitting}>
              {isSignup ? t("auth.toLogin") : t("auth.toSignup")}
            </button>
          </div>
        </div>

        <div className="cauth-back">
          <Link to="/">← Back to website</Link>
        </div>
      </motion.div>
    </div>
  );
}
