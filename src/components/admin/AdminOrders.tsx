import { useState, useEffect } from "react";
import { FileText, Loader2, Search, Check } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Order } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { orderStatusKey } from "@/lib/orders";
import { matchesText } from "./matchesText";

const ORDER_STATUSES = [
  "created",
  "confirmed",
  "in_production",
  "ready",
  "shipped",
  "delivered",
  "cancelled",
] as const;

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;

interface AdminOrdersProps {
  orders: Order[];
  loading: boolean;
  selectedOrder: Order | null;
  updatingOrderId?: string | null;
  onSelectOrder: (order: Order) => void;
  onUpdateStatus: (orderId: string, payload: { orderStatus?: string; paymentStatus?: string }) => Promise<void>;
}

export function AdminOrders({
  orders,
  loading,
  selectedOrder,
  updatingOrderId,
  onSelectOrder,
  onUpdateStatus,
}: AdminOrdersProps) {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [draftOrderStatus, setDraftOrderStatus] = useState(selectedOrder?.orderStatus || "created");
  const [draftPaymentStatus, setDraftPaymentStatus] = useState(selectedOrder?.paymentStatus || "pending");

  useEffect(() => {
    if (selectedOrder) {
      setDraftOrderStatus(selectedOrder.orderStatus || "created");
      setDraftPaymentStatus(selectedOrder.paymentStatus || "pending");
    }
  }, [selectedOrder]);

  const paymentStatusLabel = (status?: string) => t(`orders.paymentStatuses.${status || "pending"}`);

  /** Orders may come from phone-only accounts (no e-mail) or from guests (no account at all). */
  const customerLabel = (order: Order): string => {
    const name = order.user?.name || order.deliveryAddress?.fullName;
    const contact = order.user?.phone || order.deliveryAddress?.phone || order.user?.email;
    const label = [name, contact].filter(Boolean).join(", ") || t("admin.unknownCustomer");
    return order.user ? label : `${label} (${t("admin.guest")})`;
  };

  const filtered = orders.filter(
    (order) =>
      matchesText(search, [order.orderNumber, customerLabel(order), order.deliveryAddress?.phone]) &&
      (statusFilter === "all" || order.orderStatus === statusFilter)
  );

  const hasChanges =
    selectedOrder &&
    (draftOrderStatus !== (selectedOrder.orderStatus || "created") ||
      draftPaymentStatus !== (selectedOrder.paymentStatus || "pending"));

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.ordersManagement")}</h2>
        <p className="admin-page-desc">{t("admin.ordersDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 className="admin-card-title">
              {t("admin.orders")} ({filtered.length})
            </h3>
          </div>
          <div className="inventory-controls" style={{ marginBottom: 0, flex: 1, maxWidth: 460 }}>
            <div className="inventory-search">
              <Search size={16} />
              <input
                type="text"
                placeholder={t("admin.searchOrders")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="inventory-search-input"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="inventory-filter-select"
            >
              <option value="all">{t("admin.allStatuses")}</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(orderStatusKey(s))}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={48} className="animate-spin" />
              <p>{t("admin.loading")}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <FileText size={48} />
              <p>{t(orders.length === 0 ? "admin.noOrders" : "admin.nothingFound")}</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {filtered.map((order) => (
                <button
                  key={order._id}
                  type="button"
                  className={`admin-list-item admin-order-row ${selectedOrder?._id === order._id ? "active" : ""}`}
                  aria-pressed={selectedOrder?._id === order._id}
                  onClick={() => onSelectOrder(order)}
                >
                  <div className="admin-list-item-info">
                    <p className="admin-list-item-title">{order.orderNumber || order._id}</p>
                    <p className="admin-list-item-desc">
                      {customerLabel(order)} · {t(orderStatusKey(order.orderStatus))} ·{" "}
                      {paymentStatusLabel(order.paymentStatus)}
                    </p>
                  </div>
                  <div className="admin-order-sum">
                    <span className="admin-product-price">{formatPrice(order.grandTotal || 0, language)}</span>
                    <span className="admin-product-meta">{order.createdAt?.slice(0, 10)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <div className="admin-card" style={{ marginTop: 20 }}>
          <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
            <h3 className="admin-card-title">
              {t("orders.order", { number: selectedOrder.orderNumber || selectedOrder._id || "" })}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <select
                value={draftOrderStatus}
                onChange={(e) => setDraftOrderStatus(e.target.value)}
                className="inventory-filter-select"
                aria-label={t("admin.orderStatus")}
                disabled={selectedOrder.orderStatus === "cancelled"}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(orderStatusKey(s))}
                  </option>
                ))}
              </select>
              <select
                value={draftPaymentStatus}
                onChange={(e) => setDraftPaymentStatus(e.target.value)}
                className="inventory-filter-select"
                aria-label={t("admin.paymentStatus")}
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {paymentStatusLabel(s)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="admin-btn admin-btn-primary admin-btn-sm"
                disabled={!hasChanges || updatingOrderId === selectedOrder._id}
                onClick={() =>
                  selectedOrder._id &&
                  onUpdateStatus(selectedOrder._id, {
                    orderStatus: draftOrderStatus,
                    paymentStatus: draftPaymentStatus,
                  })
                }
              >
                {updatingOrderId === selectedOrder._id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Check size={14} />
                )}
                {t("admin.updateStatus")}
              </button>
            </div>
          </div>
          <div className="admin-card-body">
            <p>
              <strong>{t("admin.customer")}:</strong> {customerLabel(selectedOrder)}
            </p>
            <p>
              <strong>{t("admin.paymentMethod")}:</strong>{" "}
              {!selectedOrder.paymentMethod || selectedOrder.paymentMethod === "manual"
                ? t("admin.paymentManual")
                : selectedOrder.paymentMethod}{" "}
              ({paymentStatusLabel(selectedOrder.paymentStatus)})
            </p>
            {Number(selectedOrder.discountAmount) > 0 && (
              <p>
                <strong>{t("admin.discount")}:</strong> −{formatPrice(selectedOrder.discountAmount || 0, language)}
              </p>
            )}
            <p>
              <strong>{t("admin.total")}:</strong> {formatPrice(selectedOrder.grandTotal || 0, language)}
            </p>
            <div style={{ marginTop: 12 }}>
              <strong>{t("admin.delivery")}:</strong>
              <p>{selectedOrder.deliveryAddress?.fullName}</p>
              <p>{selectedOrder.deliveryAddress?.phone}</p>
              <p>{selectedOrder.deliveryAddress?.city}</p>
              <p>{selectedOrder.deliveryAddress?.address}</p>
            </div>
            <div style={{ marginTop: 12 }}>
              <strong>{t("admin.items")}:</strong>
              {selectedOrder.items?.map((item, index) => {
                const { variantSnapshot: variant, configuration, discountSnapshot: discount } = item;
                const productName =
                  item.nameSnapshot ||
                  (typeof item.product?.name === "string"
                    ? item.product.name
                    : item.product?.name?.ru || item.product?.name?.en);
                return (
                  <div key={index} style={{ marginTop: 8 }}>
                    <p>
                      {[productName, variant?.size?.replace(/\*/g, " × "), variant?.material, variant?.color, variant?.sku]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {/* What the workshop must make differs from the catalogue variant. */}
                    {configuration?.color && <p>{t("admin.color")}: {configuration.color}</p>}
                    {configuration?.customSize && <p>{t("product.customSize")}: {configuration.customSize}</p>}
                    {configuration?.note && <p>{t("product.customNoteLabel")}: {configuration.note}</p>}
                    {item.assemblySelected && (
                      <p>
                        {t("product.assembly")}
                        {item.assemblyPriceSnapshot ? `: +${formatPrice(item.assemblyPriceSnapshot, language)}` : ""}
                      </p>
                    )}
                    <p>
                      {item.quantity} × {formatPrice(item.priceSnapshot || 0, language)}
                      {discount ? ` (−${discount.percentage}%${discount.code ? `, ${discount.code}` : ""})` : ""}
                      {configuration?.priceToConfirm && (
                        <span className="admin-badge admin-badge-yellow" style={{ marginLeft: 8 }}>
                          {t("admin.priceToConfirm")}
                        </span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
