// src/pages/Checkout/CheckoutPage.tsx — "buy in two clicks".
// No account needed: a name and a phone are enough, a manager calls back to confirm.
// Signed-in customers (and returning guests, from localStorage) get the form prefilled,
// so a repeat order is: "Buy" on the product → "Place order".
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, MessageSquarePlus, ShoppingBag } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { useLanguage } from "@/contexts/useLanguageHook";
import { toOrderItem, useCartLines } from "@/hooks/useCartLines";
import { useUser } from "@/hooks/profileHooks";
import { useSeo } from "@/hooks/useSeo";
import {
  ApiError,
  createOrder,
  getCheckoutQuote,
  getOnlinePaymentMethods,
  startOnlinePayment,
  type Order,
  type PaymentMethod,
} from "@/lib/api";
import { apiErrorCode, apiErrorText } from "@/lib/apiErrors";
import { loginRequest, registerRequest, saveSession } from "@/lib/auth";
import { removeFromCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { displayPhone, isCompletePhone, nationalDigits, toE164 } from "@/lib/phone";
import { pageSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import "./checkout.css";

const METHOD_LABELS: Record<PaymentMethod, string> = {
  manual: "",
  payme: "Payme",
  click: "Click",
  uzum: "Uzum",
};

/** A guest's last contact, so the next order is prefilled too. */
const GUEST_CONTACT_KEY = "checkoutContact";

interface Contact {
  name: string;
  phone: string; // national digits
  address: string;
}

function readGuestContact(): Contact | null {
  try {
    const raw = JSON.parse(localStorage.getItem(GUEST_CONTACT_KEY) || "null");
    if (!raw || typeof raw !== "object") return null;
    return {
      name: String(raw.name || ""),
      phone: nationalDigits(String(raw.phone || "")),
      address: String(raw.address || ""),
    };
  } catch {
    return null;
  }
}

interface Placed {
  order: Order;
  claimToken?: string;
  contact: { name: string; phone: string };
  guest: boolean;
}

export default function CheckoutPage() {
  const { t, language } = useLanguage();
  useSeo(pageSeo("/checkout", t));
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem("authToken"));
  const { lines, total, live, isLoading: cartLoading } = useCartLines();
  const { data: user, isLoading: userLoading } = useUser();
  const { data: onlineMethods = [] } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: getOnlinePaymentMethods,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [showComment, setShowComment] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("manual");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoChecking, setPromoChecking] = useState(false);
  const prefilled = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  // Prefill once: the profile for signed-in customers, the last guest order otherwise.
  useEffect(() => {
    if (prefilled.current) return;
    if (token && userLoading) return;
    const source: Contact | null = user
      ? { name: user.name || "", phone: nationalDigits(user.phone || ""), address: user.address || "" }
      : readGuestContact();
    if (source) {
      setName(source.name);
      setPhone(source.phone);
      setAddress(source.address);
    }
    prefilled.current = true;
  }, [token, user, userLoading]);

  const orderable = lines.filter((l) => l.available);
  const isGuest = !token;
  const items = orderable.map(toOrderItem);

  // The total comes from the server, counted by the same rules as the order itself. Until the
  // answer arrives (or if it does not) the page shows the sum of the cart.
  const quoteKey = (code: string | null) => ["checkout-quote", items, code] as const;
  const { data: quote, isPlaceholderData: quoteIsOld } = useQuery({
    queryKey: quoteKey(promoCode),
    queryFn: () => getCheckoutQuote({ items, ...(promoCode ? { promoCode } : {}) }),
    enabled: live && items.length > 0 && !placed,
    placeholderData: keepPreviousData,
    retry: 1,
  });
  const finalTotal = quote?.grandTotal ?? total;
  const appliedPromo = promoCode ? quote?.promo : null;

  // An unconfirmed price cannot be charged: such an order goes through the manager first.
  const priceToConfirm = orderable.some((l) => l.priceToConfirm);
  const canPayOnline = !isGuest && onlineMethods.length > 0 && !priceToConfirm;

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code || promoChecking) return;
    setPromoError(null);
    setPromoChecking(true);
    try {
      const priced = await getCheckoutQuote({ items, promoCode: code });
      const accepted = priced.promo?.code ?? code;
      queryClient.setQueryData(quoteKey(accepted), priced);
      setPromoCode(accepted);
      setPromoInput(accepted);
    } catch (err) {
      setPromoCode(null);
      setPromoError(apiErrorText(err, t));
    } finally {
      setPromoChecking(false);
    }
  };

  const removePromo = () => {
    setPromoCode(null);
    setPromoInput("");
    setPromoError(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (processing) return;
    setFormError(null);

    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = t("auth.errors.nameRequired");
    if (!isCompletePhone(phone)) found.phone = t("auth.errors.phoneIncomplete");
    setErrors(found);
    if (found.name) return nameRef.current?.focus();
    if (found.phone) return phoneRef.current?.focus();

    const paymentMethod: PaymentMethod = canPayOnline ? method : "manual";
    const contact = { name: name.trim(), phone: toE164(phone), address: address.trim() };

    setProcessing(true);
    try {
      const { order, claimToken } = await createOrder({
        items,
        contact,
        paymentMethod,
        comment: comment.trim(),
        ...(promoCode ? { promoCode } : {}),
        ...(quote && !quoteIsOld ? { expectedTotal: quote.grandTotal } : {}),
      });

      // The order exists from here on. If the payment page does not open, the customer still gets
      // the "thank you" screen: the manager calls and arranges the payment.
      const paymentUrl =
        paymentMethod !== "manual" && order._id
          ? await startOnlinePayment({
              orderId: order._id,
              method: paymentMethod,
              returnUrl: `${window.location.origin}/profile/orders/${order._id}`,
              phone: contact.phone,
            }).catch((err) => {
              console.warn("Online payment did not start", err);
              return undefined;
            })
          : undefined;

      // Lines that could not be ordered (sold out, no price) stay in the cart.
      removeFromCart(...orderable.map((l) => l.item.id));
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      if (isGuest) {
        localStorage.setItem(GUEST_CONTACT_KEY, JSON.stringify(contact));
      } else {
        queryClient.invalidateQueries({ queryKey: ["me"] });
        queryClient.invalidateQueries({ queryKey: ["orders"] });
      }
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }
      setPlaced({ order, claimToken, contact, guest: isGuest });
      window.scrollTo({ top: 0 });
    } catch (error) {
      // An expired session was cleared by apiFetch: the next attempt goes through as a guest.
      if (error instanceof ApiError && error.status === 401) setToken(localStorage.getItem("authToken"));
      const code = apiErrorCode(error);
      if (code === "INVALID_PROMO_CODE") removePromo();
      // Prices, discounts or stock changed while the page was open: show the current ones.
      if (error instanceof ApiError && (error.status === 409 || code === "INVALID_PROMO_CODE")) {
        queryClient.invalidateQueries({ queryKey: ["checkout-quote"] });
        queryClient.invalidateQueries({ queryKey: ["catalog"] });
      }
      setFormError(apiErrorText(error, t));
    } finally {
      setProcessing(false);
    }
  };

  if (placed) {
    return (
      <Layout>
        <section className="mk-container mk-page-offset co-page">
          <OrderPlaced placed={placed} />
        </section>
      </Layout>
    );
  }

  if (!token) {
    return <Navigate to="/signup?redirect=%2Fcheckout" replace />;
  }

  const loading = cartLoading || (Boolean(token) && userLoading);

  return (
    <Layout>
      <section className="mk-container mk-page-offset co-page">
        <header className="co-head">
          <Link to="/cart" className="co-head__back">
            <ArrowLeft size={16} aria-hidden="true" />
            {t("checkout.backToCart")}
          </Link>
          <h1 className="co-head__title">{t("checkout.title")}</h1>
          {isGuest && (
            <p className="co-head__account">
              {t("checkout.haveAccount")}{" "}
              <Link to="/login?redirect=%2Fcheckout">{t("checkout.signIn")}</Link>
            </p>
          )}
        </header>

        {loading ? (
          <p className="co-muted">{t("common.loading")}</p>
        ) : orderable.length === 0 || !live ? (
          <div className="cstate">
            <ShoppingBag className="cstate__icon" aria-hidden="true" />
            <p className="cstate__text">{live ? t("cart.empty") : t("product.orderOffline")}</p>
            <Link to="/" className="mk-btn mk-btn--primary">
              {t("cart.continueShopping")}
            </Link>
          </div>
        ) : (
          <form className="co-grid" onSubmit={onSubmit} noValidate>
            <div className="co-main">
              <section className="co-card" aria-labelledby="co-contact">
                <h2 id="co-contact" className="co-card__title">
                  <span className="co-card__step">1</span>
                  {t("checkout.contactTitle")}
                </h2>
                {isGuest && <p className="co-card__hint">{t("checkout.contactHint")}</p>}

                <div className="co-fields">
                  <div className={cn("co-field", errors.name && "has-error")}>
                    <label htmlFor="co-name">{t("auth.name")}</label>
                    <input
                      ref={nameRef}
                      id="co-name"
                      className="co-input"
                      autoComplete="name"
                      autoCapitalize="words"
                      maxLength={100}
                      placeholder={t("auth.namePlaceholder")}
                      value={name}
                      aria-invalid={Boolean(errors.name) || undefined}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                      }}
                    />
                    {errors.name && <p className="co-field__error">{errors.name}</p>}
                  </div>

                  <div className={cn("co-field", errors.phone && "has-error")}>
                    <label htmlFor="co-phone">{t("auth.phone")}</label>
                    <PhoneInput
                      ref={phoneRef}
                      id="co-phone"
                      className="co-input co-input--phone"
                      value={phone}
                      invalid={Boolean(errors.phone)}
                      onValueChange={(d) => {
                        setPhone(d);
                        if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                      }}
                    />
                    {errors.phone && <p className="co-field__error">{errors.phone}</p>}
                  </div>

                  <div className="co-field co-field--wide">
                    <label htmlFor="co-address">
                      {t("checkout.deliveryAddress")}{" "}
                      <span className="co-field__optional">· {t("checkout.addressOptional")}</span>
                    </label>
                    <input
                      id="co-address"
                      className="co-input"
                      autoComplete="street-address"
                      maxLength={500}
                      placeholder={t("checkout.addressPlaceholder")}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>

                  <div className="co-field co-field--wide">
                    {showComment ? (
                      <>
                        <label htmlFor="co-comment">{t("checkout.commentLabel")}</label>
                        <textarea
                          id="co-comment"
                          className="co-input co-input--area"
                          rows={3}
                          maxLength={500}
                          autoFocus
                          placeholder={t("checkout.commentPlaceholder")}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        />
                      </>
                    ) : (
                      <button type="button" className="co-link" onClick={() => setShowComment(true)}>
                        <MessageSquarePlus size={16} aria-hidden="true" />
                        {t("checkout.addComment")}
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <section className="co-card" aria-labelledby="co-pay">
                <h2 id="co-pay" className="co-card__title">
                  <span className="co-card__step">2</span>
                  {t("checkout.payTitle")}
                </h2>
                <div className="co-pay" role="radiogroup" aria-labelledby="co-pay">
                  <label className={cn("co-pay__option", (method === "manual" || !canPayOnline) && "is-checked")}>
                    <input
                      type="radio"
                      name="pay"
                      value="manual"
                      checked={method === "manual" || !canPayOnline}
                      onChange={() => setMethod("manual")}
                    />
                    <span className="co-pay__text">
                      <strong>{t("checkout.payManual")}</strong>
                      <small>{t("checkout.payManualHint")}</small>
                    </span>
                  </label>
                  {canPayOnline &&
                    onlineMethods.map((m) => (
                      <label key={m} className={cn("co-pay__option", method === m && "is-checked")}>
                        <input type="radio" name="pay" value={m} checked={method === m} onChange={() => setMethod(m)} />
                        <span className="co-pay__text">
                          <strong>{METHOD_LABELS[m] || m}</strong>
                          <small>{t("checkout.payOnlineOption")}</small>
                        </span>
                      </label>
                    ))}
                </div>
                {isGuest && onlineMethods.length > 0 && (
                  <p className="co-card__hint">
                    {t("checkout.onlineNeedsAccount")} ·{" "}
                    <Link to="/login?redirect=%2Fcheckout">{t("checkout.signIn")}</Link>
                  </p>
                )}
              </section>
            </div>

            <aside className="co-summary" aria-labelledby="co-summary-title">
              <h2 id="co-summary-title" className="co-summary__title">
                {t("checkout.itemsTitle")}
              </h2>
              <ul className="co-items">
                {orderable.map((l) => (
                  <li key={l.item.id} className="co-item">
                    <div className="co-item__media">
                      {l.image ? <img src={l.image} alt="" loading="lazy" /> : null}
                      <span className="co-item__qty">{l.item.quantity}</span>
                    </div>
                    <div className="co-item__body">
                      <p className="co-item__name">{l.name}</p>
                      {l.label && <p className="co-item__meta">{l.label}</p>}
                    </div>
                    <p className="co-item__price">{formatPrice(l.lineTotal, language)}</p>
                  </li>
                ))}
              </ul>
              <div style={{ margin: "0.75rem 0", paddingTop: "0.75rem", borderTop: "1px solid var(--mk-border, #e5e7eb)" }}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    className="co-input"
                    placeholder={t("checkout.promoPlaceholder")}
                    aria-label={t("checkout.promoPlaceholder")}
                    value={promoInput}
                    disabled={Boolean(promoCode) || promoChecking}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      if (promoError) setPromoError(null);
                    }}
                    style={{ flex: 1, minWidth: 0 }}
                  />
                  {promoCode ? (
                    <button
                      type="button"
                      className="mk-btn"
                      aria-label={t("checkout.promoRemove")}
                      onClick={removePromo}
                    >
                      ×
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="mk-btn"
                      disabled={!promoInput.trim() || promoChecking}
                      onClick={handleApplyPromo}
                    >
                      {promoChecking ? "..." : t("checkout.promoApply")}
                    </button>
                  )}
                </div>
                {promoError && (
                  <p className="co-field__error" style={{ marginTop: "0.35rem" }}>
                    {promoError}
                  </p>
                )}
                {appliedPromo && (
                  <p style={{ fontSize: "0.82rem", color: "var(--mk-primary)", marginTop: "0.35rem" }}>
                    {appliedPromo.applied
                      ? `${appliedPromo.code} (−${appliedPromo.percentage}%)`
                      : t("checkout.promoNotCombined", { code: appliedPromo.code })}
                  </p>
                )}
              </div>
              <div className="co-summary__total">
                <span>{t("checkout.total")}</span>
                <strong>{formatPrice(finalTotal, language)}</strong>
              </div>

              {priceToConfirm && (
                <p className="co-item__meta" style={{ marginBottom: "0.9rem" }}>
                  {t("product.customImpactNotice")}
                </p>
              )}
              {formError && <p className="co-alert co-alert--summary">{formError}</p>}

              <button
                type="submit"
                className="mk-btn mk-btn--primary co-submit"
                disabled={processing}
                aria-busy={processing}
              >
                {processing && <span className="co-spinner" aria-hidden="true" />}
                <span className={cn(processing && "co-submit__label--hidden")}>{t("checkout.placeOrder")}</span>
              </button>
              <p className="co-summary__note">
                {t("checkout.submitHint")}{" "}
                <Link to="/privacy" style={{ textDecoration: "underline" }}>
                  {language === "uz" ? "Maxfiylik siyosati" : language === "en" ? "Privacy Policy" : "Политика конфиденциальности"}
                </Link>
              </p>
            </aside>

            {/* Phones: total and the button stay under the thumb while the form scrolls. */}
            <div className="co-mobilebar">
              {formError && (
                <p className="co-alert co-alert--bar" role="alert">
                  {formError}
                </p>
              )}
              <div className="co-mobilebar__row">
                <div className="co-mobilebar__total">
                  <span>{t("checkout.total")}</span>
                  <strong>{formatPrice(finalTotal, language)}</strong>
                </div>
                <button
                  type="submit"
                  className="mk-btn mk-btn--primary co-submit"
                  disabled={processing}
                  aria-busy={processing}
                >
                  {processing && <span className="co-spinner" aria-hidden="true" />}
                  <span className={cn(processing && "co-submit__label--hidden")}>{t("checkout.placeOrder")}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </Layout>
  );
}

/** "Thank you" screen. A guest can keep the order in an account with a single password field. */
function OrderPlaced({ placed }: { placed: Placed }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"register" | "login">("register");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { order, claimToken, contact, guest } = placed;
  const canSave = guest && Boolean(claimToken);
  const signedIn = !guest || saved;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (password.length < 6) {
      setError(t("auth.errors.passwordShort"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res =
        mode === "register"
          ? await registerRequest({ name: contact.name, phone: contact.phone, password, claimToken })
          : await loginRequest({ phone: contact.phone, password, claimToken });
      saveSession(res.token, res.user);
      queryClient.removeQueries();
      setSaved(true);
    } catch (err) {
      // The number already has an account: the same field becomes "enter your password".
      if (apiErrorCode(err) === "PHONE_TAKEN") {
        setMode("login");
        setPassword("");
      }
      setError(apiErrorText(err, t));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="co-done">
      <CheckCircle2 className="co-done__icon" aria-hidden="true" />
      {/* No-break space/hyphen: the order number and the phone never split across lines. */}
      <h1 className="co-done__title">
        {t("checkout.orderPlacedTitle", { number: (order.orderNumber || "").replace(/-/g, "\u2011") })}
      </h1>
      <p className="co-done__text">
        {t("checkout.orderPlacedText", { phone: displayPhone(contact.phone).replace(/ /g, "\u00a0") })}
      </p>

      {canSave && !saved && (
        <form className="co-save" onSubmit={save} noValidate>
          <h2 className="co-save__title">{t("checkout.saveTitle")}</h2>
          <p className="co-save__text">{mode === "register" ? t("checkout.saveText") : error}</p>
          <div className="co-save__row">
            <div className="co-input co-input--password">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                aria-label={mode === "register" ? t("auth.passwordNew") : t("auth.password")}
                placeholder={mode === "register" ? t("auth.passwordNew") : t("auth.password")}
                value={password}
                maxLength={128}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="co-input__toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            <button type="submit" className="mk-btn mk-btn--primary" disabled={saving} aria-busy={saving}>
              {mode === "register" ? t("checkout.saveButton") : t("auth.submitLogin")}
            </button>
          </div>
          {error && mode === "register" && (
            <p className="co-field__error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      {saved && <p className="co-save__done">{t("checkout.saved")}</p>}

      <div className="co-done__actions">
        {signedIn && order._id && (
          <Link to={`/profile/orders/${order._id}`} className="mk-btn mk-btn--primary">
            {t("checkout.viewOrder")}
          </Link>
        )}
        <Link to="/" className="mk-btn mk-btn--outline">
          {t("cart.continueShopping")}
        </Link>
      </div>
    </div>
  );
}
