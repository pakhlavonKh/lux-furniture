// src/pages/Account/AccountPage.tsx — the customer's orders and details (/account; /profile is the
// old address of the same page).
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/useLanguageHook";
import { forgetCustomer, useOrders, useUser, type MeUser, type Order } from "@/hooks/profileHooks";
import { useOrderAgain } from "@/hooks/useOrderAgain";
import { useSeo } from "@/hooks/useSeo";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { apiErrorText } from "@/lib/apiErrors";
import { clearSession } from "@/lib/auth";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { DATE_LOCALES, formatPrice } from "@/lib/format";
import { orderItemPicture, orderStatusKey, orderStatusTone, orderTitle } from "@/lib/orders";
import { isCompletePhone, nationalDigits, toE164 } from "@/lib/phone";
import { pageSeo } from "@/lib/seo";
import "./account.css";

export default function AccountPage() {
  const { t } = useLanguage();
  useSeo(pageSeo("/account", t));
  const navigate = useNavigate();
  const { hash } = useLocation();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("authToken");
  const { data: user, isLoading, isFetching, refetch } = useUser();
  const orders = useOrders();

  useEffect(() => {
    if (!token) navigate("/login", { replace: true });
  }, [token, navigate]);

  // /account#details opens the form at once: the order needs a phone or an address.
  const loaded = Boolean(user) && !orders.isLoading;
  useEffect(() => {
    if (loaded && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [loaded, hash]);

  const signOut = (to: string) => {
    clearSession();
    forgetCustomer(queryClient);
    navigate(to, { replace: to === "/login" });
  };

  if (!token || isLoading || orders.isLoading) {
    return (
      <Layout>
        <section className="mk-band" aria-busy="true">
          <div className="mk-container mk-band__inner">
            <p className="mk-h1">{t("common.loading")}</p>
          </div>
        </section>
      </Layout>
    );
  }

  // The token is there but the profile did not load (API down, network error, server error).
  // A 401 clears the token in apiFetch and the effect above sends the user to /login; for anything
  // else show a real page with a way forward instead of rendering nothing (a blank white screen).
  if (!user) {
    return (
      <Layout>
        <section className="mk-band">
          <div className="mk-container mk-state" role="alert">
            <h1 className="mk-h2">{t("profile.loadFailed")}</h1>
            <p className="mk-state__text">{t("account.loadFailedHint")}</p>
            <div className="mk-row">
              <button type="button" className="mk-btn mk-btn--scene" onClick={() => refetch()} disabled={isFetching}>
                {t("common.retry")}
              </button>
              <button type="button" className="mk-btn mk-btn--scene-line" onClick={() => signOut("/login")}>
                {t("account.logout")}
              </button>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="mk-band">
        <div className="mk-container mk-band__inner">
          <h1 className="mk-h1">{t("account.hello", { name: user.name })}</h1>
          <button type="button" className="mk-btn mk-btn--scene-line mk-btn--small" onClick={() => signOut("/")}>
            {t("account.logout")}
          </button>
        </div>
      </section>

      <div className="mk-container account">
        <section id="orders" className="account__orders">
          <h2 className="mk-h2 mk-h2--small">{t("profile.myOrders")}</h2>
          <Orders list={orders.data ?? []} failed={orders.isError} onRetry={() => orders.refetch()} />
        </section>
        <section id="details" className="account__details">
          <h2 className="mk-h2 mk-h2--small">{t("account.details")}</h2>
          <Details key={user._id} user={user} />
        </section>
      </div>
    </Layout>
  );
}

function Orders({ list, failed, onRetry }: { list: Order[]; failed: boolean; onRetry: () => void }) {
  const { t, language } = useLanguage();
  const orderAgain = useOrderAgain();

  // "Could not be loaded" is not the same as "there are no orders".
  if (list.length === 0) {
    return (
      <div className="mk-stack">
        <p className="mk-muted">{t(failed ? "account.ordersFailed" : "profile.noOrders")}</p>
        {failed ? (
          <button type="button" className="mk-btn mk-btn--outline" onClick={onRetry}>
            {t("common.retry")}
          </button>
        ) : (
          <Link to={CATALOG_PATH} className="mk-btn mk-btn--outline">
            {t("cart.openCatalog")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <ul className="mk-rules">
      {list.map((order) => {
        const first = order.items?.[0];
        const date =
          order.createdAt &&
          new Date(order.createdAt).toLocaleDateString(DATE_LOCALES[language], {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        return (
          <li key={order._id} className="order-row">
            <span className="order-row__picture">
              {first && <ProductPicture {...orderItemPicture(first)} maxWidth={104} maxHeight={78} />}
            </span>
            <div className="order-row__what">
              <Link to={`/profile/orders/${order._id}`} className="order-row__name mk-tap">
                {orderTitle(order)}
              </Link>
              <p className="mk-muted">{[order.orderNumber, date].filter(Boolean).join(" · ")}</p>
              <p className={`order-row__status order-row__status--${orderStatusTone(order.orderStatus)}`}>
                {t(orderStatusKey(order.orderStatus))}
              </p>
            </div>
            <p className="order-row__sum">{formatPrice(order.grandTotal || 0, language)}</p>
            <button type="button" className="mk-chip" onClick={() => orderAgain(order)}>
              {t("profile.orderAgain")}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Details({ user }: { user: MeUser }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(nationalDigits(user.phone || ""));
  const [email, setEmail] = useState(user.email || "");
  const [address, setAddress] = useState(user.address || "");
  const [phoneError, setPhoneError] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      apiFetch("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({ name, phone: phone ? toE164(phone) : "", email, address }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast({ title: t("account.profileUpdated") });
    },
    onError: (error) =>
      toast({ title: t("account.updateFailed"), description: apiErrorText(error, t), variant: "destructive" }),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (phone && !isCompletePhone(phone)) {
      setPhoneError(true);
      return;
    }
    save.mutate();
  };

  return (
    <form className="mk-form" onSubmit={submit} noValidate>
      <div className="mk-field">
        <label htmlFor="account-name">{t("account.fullName")}</label>
        <input
          id="account-name"
          className="mk-input"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="mk-field">
        {/* The login of the account */}
        <label htmlFor="account-phone">{t("account.phone")}</label>
        <PhoneInput
          id="account-phone"
          value={phone}
          invalid={phoneError}
          onValueChange={(digits) => {
            setPhone(digits);
            setPhoneError(false);
          }}
        />
        {phoneError && <span className="mk-field__error">{t("auth.errors.phoneIncomplete")}</span>}
      </div>
      <div className="mk-field">
        <label htmlFor="account-email">{t("account.emailOptional")}</label>
        <input
          id="account-email"
          className="mk-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <span className="mk-field__hint">{t("account.emailHint")}</span>
      </div>
      <div className="mk-field">
        <label htmlFor="account-address">{t("account.address")}</label>
        <textarea
          id="account-address"
          className="mk-textarea"
          rows={2}
          autoComplete="street-address"
          maxLength={500}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={t("account.addressPlaceholder")}
        />
      </div>
      <button type="submit" className="mk-btn mk-btn--primary" disabled={save.isPending}>
        {save.isPending ? t("account.saving") : t("account.saveChanges")}
      </button>
    </form>
  );
}
