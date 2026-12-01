// src/pages/Checkout/CheckoutPage.tsx
import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCartLines } from "@/hooks/useCartLines";
import { useUser } from "@/hooks/profileHooks";
import {
  ApiError,
  createOrder,
  getOnlinePaymentMethods,
  startOnlinePayment,
  type Order,
  type PaymentMethod,
} from "@/lib/api";
import { clearCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import "../cart-page.css";


const METHOD_LABELS: Record<PaymentMethod, string> = {
  manual: "",
  payme: "Payme",
  click: "Click",
  uzum: "Uzum",
};

function Shell({ children }: { children: ReactNode }) {
  return (
    <Layout>
      <section className="cart-page container-luxury">
        <div style={{ maxWidth: "40rem", margin: "0 auto", display: "grid", gap: "1rem" }}>{children}</div>
      </section>
    </Layout>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const token = localStorage.getItem("authToken");
  const { lines, total, live, isLoading: cartLoading } = useCartLines();
  const [comment, setComment] = useState("");
  const [processing, setProcessing] = useState<PaymentMethod | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);

  const { data: user, isLoading } = useUser();
  const { data: onlineMethods = [] } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: getOnlinePaymentMethods,
    enabled: Boolean(token),
    staleTime: 10 * 60 * 1000,
  });


  const errorMessage = (error: unknown) => {
    if (error instanceof ApiError) {
      if (error.code) {
        const key = `errors.codes.${error.code}`;
        const text = t(key);
        if (text !== key) return text;
      }
      if (error.status === 0) return t("errors.network");
      if (error.status < 500) return error.message;
    }
    return t("errors.generic");
  };

  const placeOrder = async (method: PaymentMethod) => {
    setProcessing(method);
    try {
      const order = await createOrder({
        paymentMethod: method,
        comment,
        items: lines
          .filter((l) => l.available)
          .map((l) => ({
            productId: l.item.productId,
            variantSku: l.item.variantSku,
            quantity: l.item.quantity,
          })),
      });
      clearCart();

      if (method !== "manual" && order._id) {
        const url = await startOnlinePayment({
          orderId: order._id,
          method,
          returnUrl: `${window.location.origin}/profile/orders/${order._id}`,
          phone: user?.phone,
        });
        if (url) {
          window.location.href = url;
          return;
        }
      }
      setPlaced(order);
      window.scrollTo({ top: 0 });
    } catch (error) {
      toast.error(t("checkout.failed"), { description: errorMessage(error) });
    } finally {
      setProcessing(null);
    }
  };

  if (placed) {
    return (
      <Shell>
        <div className="checkout-success">
          <CheckCircle2 aria-hidden="true" />
          <h1 className="cart-page__title">{t("checkout.orderPlacedTitle", { number: placed.orderNumber || "" })}</h1>
          <p className="checkout-muted">{t("checkout.orderPlacedText", { phone: user?.phone || "" })}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center" }}>
            {placed._id && (
              <Link to={`/profile/orders/${placed._id}`} className="btn-luxury cart-page__cta">
                {t("checkout.viewOrder")}
              </Link>
            )}
            <Link to="/" className="btn-ghost-luxury">
              {t("cart.continueShopping")}
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  if (!token) {
    return (
      <Shell>
        <h1 className="cart-page__title">{t("checkout.loginRequired")}</h1>
        <button type="button" className="btn-luxury cart-page__cta" onClick={() => navigate("/login")}>
          {t("checkout.goToLogin")}
        </button>
      </Shell>
    );
  }

  if (isLoading || cartLoading) {
    return (
      <Shell>
        <p className="checkout-muted">{t("common.loading")}</p>
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell>
        <h1 className="cart-page__title">{t("checkout.profileNotLoaded")}</h1>
        <button type="button" className="btn-luxury cart-page__cta" onClick={() => navigate("/profile")}>
          {t("checkout.myProfile")}
        </button>
      </Shell>
    );
  }

  const orderable = lines.filter((l) => l.available);
  if (orderable.length === 0 || !live) {
    return (
      <Shell>
        <h1 className="cart-page__title">{t("checkout.title")}</h1>
        <p className="checkout-muted">{live ? t("cart.empty") : t("product.orderOffline")}</p>
        <Link to="/cart" className="btn-ghost-luxury" style={{ justifySelf: "start" }}>
          {t("checkout.backToCart")}
        </Link>
      </Shell>
    );
  }

  if (!user.phone || !user.address) {
    return (
      <Shell>
        <h1 className="cart-page__title">{t("checkout.completeProfile")}</h1>
        <p className="checkout-muted">{t("checkout.profileRequired")}</p>
        <button
          type="button"
          className="btn-luxury cart-page__cta"
          onClick={() => navigate("/profile", { state: { focus: "address" } })}
        >
          {t("checkout.editAddress")}
        </button>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="cart-page__title">{t("checkout.title")}</h1>

      <div className="checkout-card">
        <h2>{t("checkout.summary")}</h2>
        <ul className="checkout-items">
          {orderable.map((l) => (
            <li key={l.item.id}>
              <span>
                {l.name}
                {l.label ? ` · ${l.label}` : ""} × {l.item.quantity}
              </span>
              <span>{formatPrice(l.unitPrice * l.item.quantity, language)}</span>
            </li>
          ))}
        </ul>
        <div className="cart-summary__row cart-summary__row--total">
          <span>{t("cart.total")}</span>
          <span>{formatPrice(total, language)}</span>
        </div>
      </div>

      <div className="checkout-card">
        <h2>{t("checkout.deliveryAddress")}</h2>
        <p>
          {t("checkout.recipient")}: {user.name}, {user.phone}
        </p>
        <p className="checkout-muted" style={{ whiteSpace: "pre-wrap" }}>
          {user.address}
        </p>
        <Link to="/profile" state={{ focus: "address" }} className="cart-summary__continue" style={{ textAlign: "left" }}>
          {t("checkout.editAddress")}
        </Link>
        <label htmlFor="checkout-comment" className="checkout-muted">
          {t("checkout.commentLabel")}
        </label>
        <textarea
          id="checkout-comment"
          value={comment}
          maxLength={500}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t("checkout.commentPlaceholder")}
          disabled={Boolean(processing)}
        />
      </div>

      <div className="checkout-card">
        <p className="checkout-muted">{t("checkout.manualNote")}</p>
        <button
          type="button"
          className="btn-luxury cart-page__cta"
          onClick={() => placeOrder("manual")}
          disabled={Boolean(processing)}
        >
          {processing === "manual" ? t("checkout.placing") : t("checkout.placeOrder")}
        </button>

        {onlineMethods.length > 0 && (
          <div className="checkout-methods">
            <p className="checkout-muted">{t("checkout.payOnline")}</p>
            {onlineMethods.map((method) => (
              <button
                key={method}
                type="button"
                className="btn-ghost-luxury"
                onClick={() => placeOrder(method)}
                disabled={Boolean(processing)}
              >
                {processing === method ? t("checkout.preparing") : METHOD_LABELS[method] || method}
              </button>
            ))}
          </div>
        )}
      </div>

      <Link to="/cart" className="cart-summary__continue">
        {t("checkout.backToCart")}
      </Link>
    </Shell>
  );
}
