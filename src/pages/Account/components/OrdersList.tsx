// src/pages/Account/components/OrdersList.tsx
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Order } from "@/hooks/profileHooks";
import { DATE_LOCALES, formatPrice } from "@/lib/format";
import { orderStatusKey, orderStatusTone } from "@/lib/orders";
import "../account.css";

const STATUS_CLASS = {
  processing: "order-status-processing",
  "on-way": "order-status-processing",
  delivered: "order-status-completed",
  cancelled: "order-status-cancelled",
} as const;

interface OrdersListProps {
  orders: Order[];
  /** The list could not be loaded, which is not the same as having no orders. */
  failed?: boolean;
  onRetry?: () => void;
}

export default function OrdersList({ orders, failed, onRetry }: OrdersListProps) {
  const { t, language } = useLanguage();

  return (
    <div className="orders-section">
      <div className="orders-header">
        <h2 className="orders-title">{t("account.orderHistory")}</h2>
        <p className="orders-subtitle">{t("account.trackOrders")}</p>
      </div>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <div className="orders-empty-icon">
            <svg className="orders-empty-icon-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8a2 2 0 012-2z" />
            </svg>
          </div>
          <p className="orders-empty-title">{t(failed ? "account.ordersFailed" : "account.noOrders")}</p>
          {failed ? (
            <button type="button" className="mk-btn mk-btn--outline" onClick={onRetry}>
              {t("common.retry")}
            </button>
          ) : (
            <p className="orders-empty-description">{t("account.noOrdersDescription")}</p>
          )}
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order, index) => (
            <Link key={order._id} to={`/profile/orders/${order._id}`} className="order-card">
              <div className="order-card-content">
                {/* Left Section */}
                <div className="order-card-left">
                  <div className="order-card-header">
                    <span className="order-card-label">{t("account.order")}</span>
                    {/* Newest first, but the first order stays #0001 when new ones arrive. */}
                    <p className="order-card-number">#{String(orders.length - index).padStart(4, "0")}</p>
                  </div>
                  <div className="order-card-details">
                    <p className="order-card-id">{order.orderNumber}</p>
                    {order.createdAt && (
                      <p className="order-card-date">
                        {new Date(order.createdAt).toLocaleDateString(DATE_LOCALES[language], {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Section */}
                <div className="order-card-right">
                  <span
                    className={`order-status-badge ${
                      !order.orderStatus || order.orderStatus === "created"
                        ? "order-status-pending"
                        : STATUS_CLASS[orderStatusTone(order.orderStatus)]
                    }`}
                  >
                    {t(orderStatusKey(order.orderStatus))}
                  </span>
                  <p className="order-card-price">{formatPrice(order.grandTotal || 0, language)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
