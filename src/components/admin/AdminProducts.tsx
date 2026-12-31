import { useState, useMemo } from "react";
import { Plus, Edit2, Trash2, Loader2, Package, Search } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { resolveMediaUrl, type ProductData } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { categoryLabel } from "./categoryLabel";

interface AdminProductsProps {
  products: ProductData[];
  loading: boolean;
  deletingId: string | null;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (product: ProductData) => void;
}

export function AdminProducts({
  products,
  loading,
  deletingId,
  onAdd,
  onEdit,
  onDelete,
}: AdminProductsProps) {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        (p.name?.en || "").toLowerCase().includes(q) ||
        (p.name?.ru || "").toLowerCase().includes(q) ||
        (p.name?.uz || "").toLowerCase().includes(q) ||
        (p.slug || "").toLowerCase().includes(q) ||
        (p.variants || []).some((v) => (v.sku || "").toLowerCase().includes(q));
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const isActive = p.isActive !== false;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.productsManagement")}</h2>
        <p className="admin-page-desc">{t("admin.productsDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 className="admin-card-title">
              {t("admin.products")} ({filtered.length}
              {filtered.length !== products.length ? ` / ${products.length}` : ""})
            </h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="inventory-search" style={{ minWidth: 200 }}>
              <Search size={16} />
              <input
                type="text"
                placeholder={t("admin.searchProducts")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="inventory-search-input"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="inventory-filter-select"
            >
              <option value="all">{t("admin.allCategories")}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryLabel(t, cat)}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
              className="inventory-filter-select"
            >
              <option value="all">{t("admin.allRoles")}</option>
              <option value="active">{t("admin.visible")}</option>
              <option value="inactive">{t("admin.hidden")}</option>
            </select>
            <button className="admin-btn admin-btn-primary" onClick={onAdd}>
              <Plus size={16} />
              {t("admin.addProduct")}
            </button>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto" }} />
              <p style={{ marginTop: 12 }}>{t("admin.loading")}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <Package size={48} />
              <p>{t(products.length === 0 ? "admin.noProductsDesc" : "admin.nothingFound")}</p>
              {products.length === 0 && (
                <button className="admin-btn admin-btn-primary" onClick={onAdd}>
                  <Plus size={16} />
                  {t("admin.addProduct")}
                </button>
              )}
            </div>
          ) : (
            <div className="admin-product-table">
              {filtered.map((product) => (
                <div key={product._id} className="admin-product-row">
                  {product.images?.[0]?.url ? (
                    <img
                      src={resolveMediaUrl(product.images[0].url)}
                      alt={product.name?.[language] || ""}
                      className="admin-product-thumb"
                    />
                  ) : (
                    <div className="admin-product-thumb-placeholder">
                      <Package size={20} />
                    </div>
                  )}

                  <div className="admin-product-info">
                    <p className="admin-product-name">
                      {product.name?.[language] || product.name?.en}
                    </p>
                    <p className="admin-product-meta">
                      {categoryLabel(t, product.category)} ·{" "}
                      {t("admin.variantsCount", { count: product.variants?.length || 0 })}
                      {product.isActive === false && (
                        <span className="admin-badge admin-badge-red" style={{ marginLeft: 8 }}>
                          {t("admin.hidden")}
                        </span>
                      )}
                      {product.isFeatured && (
                        <span className="admin-badge admin-badge-yellow" style={{ marginLeft: 8 }}>
                          {t("admin.featured")}
                        </span>
                      )}
                    </p>
                  </div>

                  <span className="admin-product-price">
                    {product.basePrice > 0
                      ? formatPrice(product.basePrice, language)
                      : t("common.priceOnRequest")}
                  </span>

                  <div className="admin-product-actions">
                    <button
                      className="admin-btn admin-btn-sm"
                      onClick={() => onEdit(product._id!)}
                    >
                      <Edit2 size={14} />
                      {t("admin.edit")}
                    </button>
                    <button
                      className="admin-btn admin-btn-sm admin-btn-danger"
                      onClick={() => onDelete(product)}
                      disabled={deletingId === product._id}
                    >
                      {deletingId === product._id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      {t("admin.delete")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
