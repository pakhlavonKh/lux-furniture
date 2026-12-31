import { useState } from "react";
import { KeyRound, Users, Search, Loader2, Shield, ShieldOff } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { AdminUser } from "@/lib/api";
import { matchesText } from "./matchesText";

interface AdminUsersProps {
  users: AdminUser[];
  loading: boolean;
  currentUserId?: string;
  updatingUserId: string | null;
  onToggleAdmin: (user: AdminUser) => void;
  onResetPassword: (user: AdminUser) => void;
}

export function AdminUsers({
  users,
  loading,
  currentUserId,
  updatingUserId,
  onToggleAdmin,
  onResetPassword,
}: AdminUsersProps) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "user">("all");

  const filtered = users.filter((u) => {
    const isAdmin = Boolean(u.is_admin || u.role === "admin");
    const matchesRole = roleFilter === "all" || (roleFilter === "admin") === isAdmin;
    return matchesRole && matchesText(search, [u.name, u.email, u.phone]);
  });

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.usersManagement")}</h2>
        <p className="admin-page-desc">{t("admin.usersDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <h3 className="admin-card-title">
            {t("admin.users")} ({filtered.length})
          </h3>
          <div className="inventory-controls" style={{ marginBottom: 0, flex: 1, maxWidth: 460 }}>
            <div className="inventory-search">
              <Search size={16} />
              <input
                type="text"
                placeholder={t("admin.searchUsers")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="inventory-search-input"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "all" | "admin" | "user")}
              className="inventory-filter-select"
            >
              <option value="all">{t("admin.allRoles")}</option>
              <option value="admin">{t("admin.admins")}</option>
              <option value="user">{t("admin.users")}</option>
            </select>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={36} className="animate-spin" />
              <p>{t("admin.loading")}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <Users size={48} />
              <p>{t("admin.nothingFound")}</p>
            </div>
          ) : (
            filtered.map((u) => {
              const uid = u._id || u.id || "";
              const isAdmin = Boolean(u.is_admin || u.role === "admin");
              const isSelf = Boolean(currentUserId && uid === currentUserId);
              const isBusy = updatingUserId === uid;

              return (
                <div key={uid} className="admin-list-item">
                  <div className="admin-list-item-info">
                    <p className="admin-list-item-title">
                      {u.name || t("admin.unknownCustomer")}
                      {isSelf && (
                        <span className="admin-badge admin-badge-blue" style={{ marginLeft: 8 }}>
                          {t("admin.you")}
                        </span>
                      )}
                    </p>
                    <p className="admin-list-item-desc">
                      {[
                        [u.phone, u.email].filter(Boolean).join(" · ") || t("admin.noContact"),
                        t("admin.ordersCount", { count: u.ordersCount ?? 0 }),
                        u.createdAt && t("admin.joined", { date: u.createdAt.slice(0, 10) }),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`admin-badge ${isAdmin ? "admin-badge-yellow" : "admin-badge-green"}`}>
                      {t(isAdmin ? "admin.roleAdmin" : "admin.customer")}
                    </span>
                  </div>

                  <div className="admin-list-item-actions">
                    {/* The sign-in page promises to restore access by phone: this is how. */}
                    {!isAdmin && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm"
                        disabled={isBusy}
                        onClick={() => onResetPassword(u)}
                      >
                        <KeyRound size={14} />
                        {t("admin.resetPassword")}
                      </button>
                    )}
                    <button
                      type="button"
                      className={`admin-btn admin-btn-sm ${isAdmin ? "admin-btn-danger" : ""}`}
                      disabled={isSelf || isBusy}
                      title={isSelf ? t("admin.cannotChangeSelf") : undefined}
                      onClick={() => onToggleAdmin(u)}
                    >
                      {isBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : isAdmin ? (
                        <ShieldOff size={14} />
                      ) : (
                        <Shield size={14} />
                      )}
                      {t(isAdmin ? "admin.revokeAdmin" : "admin.grantAdmin")}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
