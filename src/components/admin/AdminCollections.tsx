import { Plus, Edit2, Trash2, Layers } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Collection } from "@/lib/api";

interface AdminCollectionsProps {
  collections: Collection[];
  loading?: boolean;
  onAdd: () => void;
  onEdit: (item: Collection) => void;
  onDelete: (id: string) => void;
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
        <p className="admin-page-desc">Manage collection groups and categories</p>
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
              <p>Loading collections...</p>
            </div>
          ) : collections.length === 0 ? (
            <div className="admin-empty">
              <Layers size={48} />
              <p>No collections yet</p>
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
                    {item.description || "No description"}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {item.isActive ? (
                    <span className="admin-badge admin-badge-green">Active</span>
                  ) : (
                    <span className="admin-badge admin-badge-red">Inactive</span>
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
                    onClick={() => onDelete(item._id || "")}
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
