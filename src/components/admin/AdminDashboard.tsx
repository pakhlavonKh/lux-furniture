import { Package, Newspaper, Percent, Warehouse, FileText, DollarSign } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { resolveMediaUrl, type ProductData, type News, type Discount, type Order } from "@/lib/api";
import { discountState } from "@/lib/discounts";
import { formatPrice } from "@/lib/format";
import { categoryLabel } from "./categoryLabel";

interface AdminDashboardProps {
  dbProducts: ProductData[];
  catalogCount: number;
  newsList: News[];
  discounts: Discount[];
  orders?: Order[];
}

export function AdminDashboard({
  dbProducts,
  catalogCount,
  newsList,
  discounts,
  orders = [],
}: AdminDashboardProps) {
  const { t, language } = useLanguage();

  const totalVariants = dbProducts.reduce(
    (acc, p) => acc + (p.variants?.length || 0),
    0,
  );

  const totalStock = dbProducts.reduce(
    (acc, p) =>
      acc + (p.variants?.reduce((s, v) => s + (v.stock || 0), 0) || 0),
    0,
  );

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const pendingOrders = orders.filter(
    (o) => o.orderStatus !== "cancelled" && o.orderStatus !== "delivered",
  );
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

  // The list comes in catalogue order; "recent" means added last.
  const recentProducts = [...dbProducts]
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .slice(0, 5);

  const stats = [
    {
      label: t("admin.dbProducts"),
      value: dbProducts.length,
      icon: <Package />,
      color: "blue",
    },
    {
      label: t("admin.catalogProducts"),
      value: catalogCount,
      icon: <Warehouse />,
      color: "green",
    },
    {
      label: t("admin.newsItems"),
      value: newsList.length,
      icon: <Newspaper />,
      color: "purple",
    },
    {
      label: t("admin.discountsCount"),
      value: discounts.length,
      icon: <Percent />,
      color: "orange",
    },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.dashboard")}</h2>
        <p className="admin-page-desc">{t("admin.overview")}</p>
      </div>

      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="admin-stat-card">
            <div className={`admin-stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="admin-stat-label">{stat.label}</p>
            <p className="admin-stat-value">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent products */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">{t("admin.recentProducts")}</h3>
            <p className="admin-card-desc">{t("admin.recentProductsDesc")}</p>
          </div>
        </div>
        <div className="admin-card-body no-pad">
          {recentProducts.map((product) => (
            <div key={product._id} className="admin-product-row">
              {product.images?.[0]?.url ? (
                <img
                  src={resolveMediaUrl(product.images[0].url)}
                  alt=""
                  className="admin-product-thumb"
                />
              ) : (
                <div className="admin-product-thumb-placeholder">
                  <Package size={20} />
                </div>
              )}
              <div className="admin-product-info">
                <p className="admin-product-name">
                  {product.name?.[language] || product.name?.en || product.name?.ru || t("admin.untitled")}
                </p>
                <p className="admin-product-meta">
                  {categoryLabel(t, product.category)} ·{" "}
                  {t("admin.variantsCount", { count: product.variants?.length || 0 })}
                </p>
              </div>
              <span className="admin-product-price">
                {product.basePrice > 0 ? formatPrice(product.basePrice, language) : t("common.priceOnRequest")}
              </span>
            </div>
          ))}
          {dbProducts.length === 0 && (
            <div className="admin-empty">
              <p>{t("admin.noProducts")}</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick stats row */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        <div className="admin-stat-card">
          <p className="admin-stat-label">{t("admin.totalVariants")}</p>
          <p className="admin-stat-value">{totalVariants}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">{t("admin.totalStock")}</p>
          <p className="admin-stat-value">{totalStock}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">{t("admin.activeNews")}</p>
          <p className="admin-stat-value">
            {newsList.filter((n) => n.isActive).length}
          </p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">{t("admin.activeDiscounts")}</p>
          <p className="admin-stat-value">
            {discounts.filter((d) => discountState(d) === "active").length}
          </p>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon blue">
            <FileText />
          </div>
          <p className="admin-stat-label">{t("admin.ordersPending")}</p>
          <p className="admin-stat-value">
            {orders.length} ({pendingOrders.length})
          </p>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon green">
            <DollarSign />
          </div>
          <p className="admin-stat-label">{t("admin.paidRevenue")}</p>
          <p className="admin-stat-value">
            {formatPrice(totalRevenue, language)}
          </p>
        </div>
      </div>
    </div>
  );
}
