// src/pages/Account/OrderDetailsPage.tsx — one order: where it is now, what is in it and the total.
import { Link, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useOrder, type Order } from "@/hooks/profileHooks";
import { useOrderAgain } from "@/hooks/useOrderAgain";
import { useSeo } from "@/hooks/useSeo";
import { DATE_LOCALES, formatPrice } from "@/lib/format";
import { ORDER_TIMELINE, orderItemLabel, orderItemPicture, orderStatusKey, orderTimelineStep } from "@/lib/orders";
import { pageSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import "../info.css";
import "./account.css";

const PAYMENT_NAMES: Record<string, string> = { payme: "Payme", click: "Click", uzum: "Uzum" };

function Timeline({ order }: { order: Order }) {
  const { t } = useLanguage();
  const current = orderTimelineStep(order.orderStatus);
  if (current < 0) return <p className="order-row__status--cancelled">{t("orders.statuses.cancelled")}</p>;

  return (
    <ol className="order-timeline">
      {ORDER_TIMELINE.map((status, i) => (
        <li
          key={status}
          className={cn(i < current && "is-done", i === current && "is-current")}
          aria-current={i === current ? "step" : undefined}
        >
          <span className="order-timeline__dot mk-num" aria-hidden="true">
            {i <= current ? <Check size={18} /> : i + 1}
          </span>
          {/* The current step is called by the exact status: "Ready" at the end of production. */}
          {t(i === current ? orderStatusKey(order.orderStatus) : `orders.statuses.${status}`)}
        </li>
      ))}
    </ol>
  );
}

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  useSeo(pageSeo("/account", t));
  const { data: order, isLoading, error } = useOrder(id);
  const orderAgain = useOrderAgain();
  const path = [{ label: t("profile.myOrders"), href: "/account" }];

  if (isLoading || error || !order) {
    return (
      <Layout>
        <PageHead title={isLoading ? t("common.loading") : t("orders.loadFailed")} path={path} />
      </Layout>
    );
  }

  const date = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString(DATE_LOCALES[language], {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  const payment =
    order.paymentMethod === "manual" || !order.paymentMethod
      ? t("orders.paymentManual")
      : PAYMENT_NAMES[order.paymentMethod] || order.paymentMethod;
  const paymentStatus = order.paymentStatus ? t(`orders.paymentStatuses.${order.paymentStatus}`) : "";
  const address = order.deliveryAddress;

  return (
    <Layout>
      <PageHead title={order.orderNumber || t("orders.order", { number: "" })} path={path}>
        <p>{t("orders.placedOn", { date })}</p>
      </PageHead>

      <div className="mk-container info">
        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("orders.statusTitle")}</h2>
          <Timeline order={order} />
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("orders.items")}</h2>
          <ul className="mk-rules">
            {(order.items || []).map((item, i) => (
              <li key={`${item.variantSnapshot?.sku || item.nameSnapshot}-${i}`} className="order-row">
                <span className="order-row__picture">
                  <ProductPicture {...orderItemPicture(item)} maxWidth={104} maxHeight={78} />
                </span>
                <div className="order-row__what">
                  <p className="order-row__name">{item.nameSnapshot}</p>
                  <p className="mk-muted">
                    {[orderItemLabel(item, language), item.assemblySelected && t("product.assembly")]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p>{t("orders.qty", { count: item.quantity })}</p>
                <p className="order-row__sum">{formatPrice(item.totalItemPrice, language)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("orders.summary")}</h2>
          <div>
            <p className="info__big">{formatPrice(order.grandTotal || 0, language)}</p>
            <table className="mk-table" style={{ marginTop: 16 }}>
              <tbody>
                <tr>
                  <th scope="row">{t("orders.payment")}</th>
                  <td>{[payment, paymentStatus].filter(Boolean).join(" · ")}</td>
                </tr>
                {address && (
                  <tr>
                    <th scope="row">{t("checkout.deliveryAddress")}</th>
                    <td>
                      {[address.fullName, address.phone].filter(Boolean).join(", ")}
                      <br />
                      {[address.city, address.address].filter(Boolean).join(", ")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="mk-row" style={{ marginTop: 28 }}>
              <button type="button" className="mk-btn mk-btn--primary" onClick={() => orderAgain(order)}>
                {t("profile.orderAgain")}
              </button>
              <Link to="/contact" className="mk-btn mk-btn--outline">
                {t("nav.contact")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
