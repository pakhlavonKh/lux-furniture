import { useState, useEffect } from "react";
import { FileText, Loader2, Search, Check } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Order } from "@/lib/api";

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

/** Orders may come from phone-only accounts (no e-mail) or from guests (no account at all). */
function customerLabel(order: Order): string {
  const name = order.user?.name || order.deliveryAddress?.fullName;
  const contact = order.user?.phone || order.deliveryAddress?.phone || order.user?.email;
  const label = [name, contact].filter(Boolean).join(", ") || "Unknown customer";
  return order.user ? label : `${label} (guest)`;
}

export function AdminOrders({
  orders,
  loading,
  selectedOrder,
  updatingOrderId,
  onSelectOrder,
  onUpdateStatus,
}: AdminOrdersProps) {
  const { t } = useLanguage();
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

  const filtered = orders.filter((order) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (order.orderNumber || "").toLowerCase().includes(q) ||
      customerLabel(order).toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || order.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const hasChanges =
    selectedOrder &&
    (draftOrderStatus !== (selectedOrder.orderStatus || "created") ||
      draftPaymentStatus !== (selectedOrder.paymentStatus || "pending"));

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.ordersManagement")}</h2>
        <p className="admin-page-desc">View and manage customer orders</p>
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
                placeholder="Search order # or customer..."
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
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={48} className="animate-spin" />
              <p>Loading orders...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <FileText size={48} />
              <p>{orders.length === 0 ? "No orders yet" : "No orders match your filter"}</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {filtered.map((order) => (
                <button
                  key={order._id}
                  type="button"
                  className={`admin-order-row ${selectedOrder?._id === order._id ? "active" : ""}`}
                  onClick={() => onSelectOrder(order)}
                >
                  <div>
                    <p className="admin-order-number">{order.orderNumber || order._id}</p>
                    <p className="admin-order-meta">
                      {customerLabel(order)} · {order.orderStatus} · {order.paymentStatus}
                    </p>
                  </div>
                  <div>
                    <span className="admin-order-total">{order.grandTotal?.toLocaleString()} UZS</span>
                    <span className="admin-order-date">{order.createdAt?.slice(0, 10)}</span>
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
              Order {selectedOrder.orderNumber || selectedOrder._id}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <select
                value={draftOrderStatus}
                onChange={(e) => setDraftOrderStatus(e.target.value)}
                className="inventory-filter-select"
                aria-label="Order status"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    Order: {s}
                  </option>
                ))}
              </select>
              <select
                value={draftPaymentStatus}
                onChange={(e) => setDraftPaymentStatus(e.target.value)}
                className="inventory-filter-select"
                aria-label="Payment status"
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    Payment: {s}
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
                Update Status
              </button>
            </div>
          </div>
          <div className="admin-card-body">
            <p>
              <strong>Customer:</strong> {customerLabel(selectedOrder)}
            </p>
            <p>
              <strong>Payment Method:</strong> {selectedOrder.paymentMethod || "manual"} ({selectedOrder.paymentStatus || "pending"})
            </p>
            <p>
              <strong>Total:</strong> {selectedOrder.grandTotal?.toLocaleString()} UZS
            </p>
            <div style={{ marginTop: 12 }}>
              <strong>Delivery:</strong>
              <p>{selectedOrder.deliveryAddress?.fullName}</p>
              <p>{selectedOrder.deliveryAddress?.phone}</p>
              <p>{selectedOrder.deliveryAddress?.city}</p>
              <p>{selectedOrder.deliveryAddress?.address}</p>
            </div>
            <div style={{ marginTop: 12 }}>
              <strong>Items:</strong>
              {selectedOrder.items?.map((item, index) => (
                <div key={index} style={{ marginTop: 8 }}>
                  <p>
                    {item.nameSnapshot ||
                      (typeof item.product?.name === "string"
                        ? item.product.name
                        : item.product?.name?.ru || item.product?.name?.en) ||
                      "Item"}
                    {item.variantSnapshot?.size ? ` · ${item.variantSnapshot.size}` : ""}
                    {item.variantSnapshot?.sku ? ` · ${item.variantSnapshot.sku}` : ""}
                  </p>
                  <p>{item.quantity} × {item.priceSnapshot?.toLocaleString("ru-RU")} UZS</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
