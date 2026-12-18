import { useState } from "react";
import { Users, Search, Loader2, Shield, ShieldOff } from "lucide-react";
import type { AdminUser } from "@/lib/api";

interface AdminUsersProps {
  users: AdminUser[];
  loading: boolean;
  currentUserId?: string;
  updatingUserId: string | null;
  onToggleAdmin: (user: AdminUser) => void;
}

export function AdminUsers({
  users,
  loading,
  currentUserId,
  updatingUserId,
  onToggleAdmin,
}: AdminUsersProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "user">("all");

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.phone || "").toLowerCase().includes(q);
    const isAdmin = Boolean(u.is_admin || u.role === "admin");
    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "admin" && isAdmin) ||
      (roleFilter === "user" && !isAdmin);
    return matchesSearch && matchesRole;
  });

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Users &amp; Customers</h2>
        <p className="admin-page-desc">View registered customers and manage admin access</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <h3 className="admin-card-title">Users ({filtered.length})</h3>
          <div className="inventory-controls" style={{ marginBottom: 0, flex: 1, maxWidth: 460 }}>
            <div className="inventory-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name, phone, or email..."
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
              <option value="all">All roles</option>
              <option value="admin">Admins</option>
              <option value="user">Customers</option>
            </select>
          </div>
        </div>

        <div className="admin-card-body no-pad">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={36} className="animate-spin" />
              <p>Loading users...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <Users size={48} />
              <p>No users match your filter</p>
            </div>
          ) : (
            filtered.map((u) => {
              const uid = u._id || u.id || "";
              const isAdmin = Boolean(u.is_admin || u.role === "admin");
              const isSelf = Boolean(currentUserId && uid === currentUserId);

              return (
                <div key={uid} className="admin-list-item">
                  <div className="admin-list-item-info">
                    <p className="admin-list-item-title">
                      {u.name || "Unnamed"}
                      {isSelf && (
                        <span className="admin-badge admin-badge-blue" style={{ marginLeft: 8 }}>
                          You
                        </span>
                      )}
                    </p>
                    <p className="admin-list-item-desc">
                      {[u.phone, u.email].filter(Boolean).join(" · ") || "No contact"}
                      {" · "}
                      {u.ordersCount ?? 0} order(s)
                      {u.createdAt ? ` · Joined ${u.createdAt.slice(0, 10)}` : ""}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {isAdmin ? (
                      <span className="admin-badge admin-badge-yellow">Admin</span>
                    ) : (
                      <span className="admin-badge admin-badge-green">Customer</span>
                    )}
                  </div>

                  <div className="admin-list-item-actions">
                    <button
                      type="button"
                      className={`admin-btn admin-btn-sm ${isAdmin ? "admin-btn-danger" : ""}`}
                      disabled={isSelf || updatingUserId === uid}
                      title={isSelf ? "Cannot change your own admin role" : undefined}
                      onClick={() => onToggleAdmin(u)}
                    >
                      {updatingUserId === uid ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : isAdmin ? (
                        <ShieldOff size={14} />
                      ) : (
                        <Shield size={14} />
                      )}
                      {isAdmin ? "Revoke Admin" : "Make Admin"}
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
