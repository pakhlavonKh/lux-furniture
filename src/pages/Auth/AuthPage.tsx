// src/pages/Auth/AuthPage.tsx — one screen for sign-in and sign-up (/login, /signup).
// Phone-first: signing up takes a name, a phone and a password; e-mail is added later in
// the profile, if at all. Buying never requires an account ("continue without an account").
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff, Phone, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";
import { BrandGlyph } from "@/components/brand/BrandMark";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { useLanguage } from "@/contexts/useLanguageHook";
import { readCart } from "@/lib/cart";
import { apiErrorCode, apiErrorText } from "@/lib/apiErrors";
import { hasSession, loginRequest, registerRequest, safeRedirect, saveSession } from "@/lib/auth";
import { isCompletePhone, toE164 } from "@/lib/phone";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import logoWhite from "@/assets/manaku_logo_white.png";
import "./auth.css";

type Mode = "login" | "signup";
type FieldName = "name" | "phone" | "email" | "password";

const LANGS = ["ru", "uz", "en"] as const;

function Field({
  id,
  label,
  aside,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  aside?: ReactNode;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("auth-field", error && "has-error")}>
      <div className="auth-field__head">
        <label htmlFor={id} className="auth-field__label">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="auth-field__error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="auth-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default function AuthPage() {
  const { t, language, setLanguage } = useLanguage();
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
  const fromCheckout = redirect === "/checkout" || (!redirect && cartHasItems);
  const isSignup = mode === "signup";

  // Already signed in: nothing to do here.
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
    // Keep the address bar meaningful (refresh / share) without remounting the page.
    const url = `/${next}${location.search}`;
    window.history.replaceState(window.history.state, "", url);
    window.setTimeout(() => (next === "signup" ? refs.name : refs.phone).current?.focus(), 60);
  };

  const leave = () => {
    if (fromCheckout) navigate("/checkout");
    // "default" = this page was opened directly, there is no in-app page to go back to.
    else if (location.key !== "default") navigate(-1);
    else navigate("/");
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
      // Drop anything cached for a previous visitor (profile, orders).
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

  const describedBy = (field: FieldName) =>
    errors[field] || (field === "password" && isSignup) ? `auth-${field}-msg` : undefined;

  const fade = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, height: 0 },
        animate: { opacity: 1, height: "auto" },
        exit: { opacity: 0, height: 0 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
      };

  return (
    <div className="auth-screen">
      <SEO
        title={isSignup ? t("auth.seoSignupTitle") : t("auth.seoLoginTitle")}
        description={t("auth.seoDescription")}
        url={`${SITE_URL}/${mode}`}
      />

      <div className="auth-screen__bg" aria-hidden="true">
        <div className="auth-screen__grid" />
        <span className="auth-tile auth-tile--1" />
        <span className="auth-tile auth-tile--2" />
        <span className="auth-tile auth-tile--3" />
        <span className="auth-tile auth-tile--4" />
        <span className="auth-tile auth-tile--5" />
        <BrandGlyph className="auth-screen__glyph" />
      </div>

      <header className="auth-top">
        <Link to="/" className="auth-top__logo" aria-label="Manaku">
          <img src={logoWhite} alt="Manaku" />
        </Link>
        <div className="auth-top__actions">
          <div className="auth-lang" role="group" aria-label={t("mh.language")}>
            {LANGS.map((lang) => (
              <button
                key={lang}
                type="button"
                className={cn("auth-lang__btn", language === lang && "is-active")}
                aria-pressed={language === lang}
                onClick={() => setLanguage(lang)}
              >
                {lang === "ru" ? "РУ" : lang.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" className="auth-top__close" onClick={leave} aria-label={t("auth.close")}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="auth-main">
        <motion.section
          className="auth-card"
          aria-labelledby="auth-title"
          initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 id="auth-title" className="auth-card__title">
            {isSignup ? t("auth.signupTitle") : t("auth.loginTitle")}
          </h1>
          <p className="auth-card__subtitle">{isSignup ? t("auth.signupSubtitle") : t("auth.loginSubtitle")}</p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <AnimatePresence initial={false}>
              {isSignup && (
                <motion.div key="name" className="auth-collapse" {...fade}>
                  <Field id="auth-name" label={t("auth.name")} error={errors.name}>
                    <input
                      ref={refs.name}
                      id="auth-name"
                      className="auth-input"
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
                </motion.div>
              )}
            </AnimatePresence>

            {useEmail ? (
              <Field
                id="auth-email"
                label={t("auth.email")}
                error={errors.email}
                aside={
                  <button type="button" className="auth-link" onClick={() => setUseEmail(false)}>
                    {t("auth.usePhone")}
                  </button>
                }
              >
                <input
                  ref={refs.email}
                  id="auth-email"
                  className="auth-input"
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
                    <button type="button" className="auth-link" onClick={() => setUseEmail(true)}>
                      {t("auth.useEmail")}
                    </button>
                  )
                }
              >
                <PhoneInput
                  ref={refs.phone}
                  id="auth-phone"
                  className="auth-input auth-input--phone"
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
              hint={isSignup ? t("auth.passwordHint") : undefined}
              aside={
                !isSignup && (
                  <button
                    type="button"
                    className="auth-link"
                    aria-expanded={showForgot}
                    onClick={() => setShowForgot((v) => !v)}
                  >
                    {t("auth.forgot")}
                  </button>
                )
              }
            >
              <div className={cn("auth-input auth-input--password", errors.password && "is-invalid")}>
                <input
                  ref={refs.password}
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  enterKeyHint="go"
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
                  className="auth-input__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </Field>

            <AnimatePresence initial={false}>
              {showForgot && !isSignup && (
                <motion.div key="forgot" className="auth-collapse" {...fade}>
                  <p className="auth-note">
                    {t("auth.forgotText")}{" "}
                    <a href={`tel:${SHOP_PHONE}`} className="auth-note__phone">
                      <Phone size={14} aria-hidden="true" />
                      {SHOP_PHONE_LABEL}
                    </a>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div aria-live="polite">
              {formError && (
                <p className="auth-alert" role="alert">
                  {formError.text}
                  {formError.code === "PHONE_TAKEN" && (
                    <button type="button" className="auth-alert__action" onClick={() => switchMode("login")}>
                      {t("auth.submitLogin")}
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </p>
              )}
            </div>

            <button type="submit" className="auth-btn auth-btn--primary" disabled={submitting} aria-busy={submitting}>
              {submitting ? <span className="auth-spinner" aria-hidden="true" /> : null}
              <span className={cn(submitting && "auth-btn__label--hidden")}>
                {isSignup ? t("auth.submitSignup") : t("auth.submitLogin")}
              </span>
            </button>
            <button
              type="button"
              className="auth-btn auth-btn--outline"
              onClick={() => switchMode(isSignup ? "login" : "signup")}
              disabled={submitting}
            >
              {isSignup ? t("auth.toLogin") : t("auth.toSignup")}
            </button>
          </form>

          <div className="auth-divider" role="separator">
            <span>{t("auth.or")}</span>
          </div>

          <button type="button" className="auth-btn auth-btn--dark" onClick={leave}>
            {fromCheckout ? <ShoppingBag size={17} aria-hidden="true" /> : null}
            {fromCheckout ? t("auth.guestCheckout") : t("auth.guestContinue")}
          </button>
        </motion.section>
      </main>
    </div>
  );
}
