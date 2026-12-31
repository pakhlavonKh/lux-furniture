import { Plus, Edit2, Trash2, Layers } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Collection } from "@/lib/api";

interface AdminCollectionsProps {
  collections: Collection[];
  loading?: boolean;
  onAdd: () => void;
  onEdit: (item: Collection) => void;
  onDelete: (item: Collection) => void;
}

export function AdminCollections({
  collections,
  loading,
  onAdd,
  onEdit,
  onDelete,
}: AdminCollectionsProps) {
  const { t } = useLanguage();

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.collectionsManagement")}</h2>
        <p className="admin-page-desc">{t("admin.collectionsDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">
            {t("admin.collections")} ({collections.length})
          </h3>
          <button className="admin-btn admin-btn-primary" onClick={onAdd}>
            <Plus size={16} />
            {t("admin.addCollection")}
          </button>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Layers size={48} />
              <p>{t("admin.loading")}</p>
            </div>
          ) : collections.length === 0 ? (
            <div className="admin-empty">
              <Layers size={48} />
              <p>{t("admin.noCollections")}</p>
              <button className="admin-btn admin-btn-primary" onClick={onAdd}>
                <Plus size={16} />
                {t("admin.addCollection")}
              </button>
            </div>
          ) : (
            collections.map((item) => (
              <div key={item._id} className="admin-list-item">
                <div className="admin-list-item-info">
                  <p className="admin-list-item-title">
                    {item.displayName || item.name}
                  </p>
                  <p className="admin-list-item-desc">
                    {item.description || t("admin.noDescription")}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {item.isActive ? (
                    <span className="admin-badge admin-badge-green">{t("admin.visible")}</span>
                  ) : (
                    <span className="admin-badge admin-badge-red">{t("admin.hidden")}</span>
                  )}
                </div>
                <div className="admin-list-item-actions">
                  <button
                    className="admin-btn admin-btn-sm"
                    onClick={() => onEdit(item)}
                  >
                    <Edit2 size={14} />
                    {t("admin.edit")}
                  </button>
                  <button
                    className="admin-btn admin-btn-sm admin-btn-danger"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 size={14} />
                    {t("admin.delete")}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
