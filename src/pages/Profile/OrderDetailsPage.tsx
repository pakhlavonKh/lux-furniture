// src/pages/Profile/OrderDetailsPage.tsx
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { ProductImage } from "@/components/catalog/ProductImage";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useOrder, type Order } from "@/hooks/profileHooks";
import { useSeo } from "@/hooks/useSeo";
import { DATE_LOCALES, formatPrice } from "@/lib/format";
import {
  addOrderToCart,
  ORDER_TIMELINE,
  orderItemImage,
  orderItemLabel,
  orderStatusKey,
  orderTimelineStep,
} from "@/lib/orders";
import { pageSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import "@/components/catalog/catalog.css";
import "../cart-page.css";
import "./order-details.css";

const PAYMENT_NAMES: Record<string, string> = { payme: "Payme", click: "Click", uzum: "Uzum" };

function Timeline({ order }: { order: Order }) {
  const { t } = useLanguage();
  const current = orderTimelineStep(order.orderStatus);

  if (current < 0) {
    return <p className="order-status order-status--cancelled">{t("orders.statuses.cancelled")}</p>;
  }

  return (
    <ol className="order-timeline">
      {ORDER_TIMELINE.map((status, idx) => (
        <li key={status} className={cn(idx < current && "is-done", idx === current && "is-current")}>
          <span className="order-timeline__dot" aria-hidden="true">
            {idx <= current ? <Check className="w-4 h-4" /> : idx + 1}
          </span>
          {/* The current step is called by the exact status: "Ready" at the end of production. */}
          <span>{t(idx === current ? orderStatusKey(order.orderStatus) : `orders.statuses.${status}`)}</span>
        </li>
      ))}
    </ol>
  );
}

export default function OrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  useSeo(pageSeo("/profile", t));
  const { data: order, isLoading, error } = useOrder(id);

  if (isLoading) {
    return (
      <Layout>
        <section className="cart-page container-luxury">
          <p className="checkout-muted">{t("common.loading")}</p>
        </section>
      </Layout>
    );
  }

  if (error || !order) {
    return (
      <Layout>
        <section className="cart-page container-luxury">
          <div className="cstate">
            <p className="cstate__text">{t("orders.loadFailed")}</p>
            <Link to="/profile" className="btn-ghost-luxury">
              {t("profile.myOrders")}
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const date = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString(DATE_LOCALES[language], { year: "numeric", month: "long", day: "numeric" })
    : "";
  const payment =
    order.paymentMethod === "manual" || !order.paymentMethod
      ? t("orders.paymentManual")
      : PAYMENT_NAMES[order.paymentMethod] || order.paymentMethod;
  const paymentStatus = order.paymentStatus ? t(`orders.paymentStatuses.${order.paymentStatus}`) : "";
  const address = order.deliveryAddress;

  return (
    <Layout>
      <section className="cart-page container-luxury">
        <div className="order-page">
          <nav className="pbreadcrumb" aria-label="breadcrumb">
            <Link to="/profile">{t("profile.myOrders")}</Link>
            <span aria-hidden="true">/</span>
            <span>{order.orderNumber}</span>
          </nav>

          <header>
            <h1 className="cart-page__title" style={{ marginBottom: "0.25rem" }}>
              {t("orders.order", { number: order.orderNumber || "" })}
            </h1>
            <p className="checkout-muted">
              {t("orders.placedOn", { date })} · {t(orderStatusKey(order.orderStatus))}
            </p>
          </header>

          <div className="checkout-card">
            <h2>{t("orders.statusTitle")}</h2>
            <Timeline order={order} />
          </div>

          <div className="checkout-card">
            <h2>{t("orders.items")}</h2>
            <ul className="order-items">
              {(order.items || []).map((item, idx) => (
                <li key={`${item.variantSnapshot?.sku || item.nameSnapshot}-${idx}`}>
                  <div className="order-items__media">
                    <ProductImage src={orderItemImage(item)} alt={item.nameSnapshot} />
                  </div>
                  <div className="order-items__info">
                    <p className="order-items__name">{item.nameSnapshot}</p>
                    {(orderItemLabel(item, language) || item.assemblySelected) && (
                      <p className="checkout-muted">
                        {[orderItemLabel(item, language), item.assemblySelected && t("product.assembly")]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    <p className="checkout-muted">{t("orders.qty", { count: item.quantity })}</p>
                  </div>
                  <p className="order-items__price">{formatPrice(item.totalItemPrice, language)}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="checkout-card">
            <h2>{t("orders.summary")}</h2>
            <div className="cart-summary__row cart-summary__row--total">
              <span>{t("orders.total")}</span>
              <span>{formatPrice(order.grandTotal || 0, language)}</span>
            </div>
            <div className="order-row">
              <span className="checkout-muted">{t("orders.payment")}</span>
              <span>
                {payment}
                {paymentStatus ? ` · ${paymentStatus}` : ""}
              </span>
            </div>
            {address && (
              <div className="order-row">
                <span className="checkout-muted">{t("checkout.deliveryAddress")}</span>
                <span>
                  {[address.fullName, address.phone].filter(Boolean).join(", ")}
                  <br />
                  {[address.city, address.address].filter(Boolean).join(", ")}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn-ghost-luxury"
            onClick={() => {
              if (addOrderToCart(order) > 0) {
                toast({ title: t("profile.orderAgainDone") });
                navigate("/cart");
              } else {
                toast({ title: t("profile.orderAgainFailed"), variant: "destructive" });
              }
            }}
          >
            {t("profile.orderAgain")}
          </button>
        </div>
      </section>
    </Layout>
  );
}
