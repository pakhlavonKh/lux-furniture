import { FileText, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Order } from "@/lib/api";

interface AdminOrdersProps {
  orders: Order[];
  loading: boolean;
  selectedOrder: Order | null;
  onSelectOrder: (order: Order) => void;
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
  onSelectOrder,
}: AdminOrdersProps) {
  const { t } = useLanguage();

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.ordersManagement")}</h2>
        <p className="admin-page-desc">View and manage customer orders</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              {t("admin.orders")} ({orders.length})
            </h3>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={48} className="animate-spin" />
              <p>Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="admin-empty">
              <FileText size={48} />
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {orders.map((order) => (
                <button
                  key={order._id}
                  type="button"
                  className={`admin-order-row ${selectedOrder?._id === order._id ? "active" : ""}`}
                  onClick={() => onSelectOrder(order)}
                >
                  <div>
                    <p className="admin-order-number">{order.orderNumber || order._id}</p>
                    <p className="admin-order-meta">
                      {customerLabel(order)} · {order.orderStatus}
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
          <div className="admin-card-header">
            <h3 className="admin-card-title">Order details</h3>
          </div>
          <div className="admin-card-body">
            <p>
              <strong>Order:</strong> {selectedOrder.orderNumber || selectedOrder._id}
            </p>
            <p>
              <strong>Customer:</strong> {customerLabel(selectedOrder)}
            </p>
            <p>
              <strong>Status:</strong> {selectedOrder.orderStatus}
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
