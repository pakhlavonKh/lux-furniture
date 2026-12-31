import { useState } from "react";
import { Inbox, Loader2, Search } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { Lead, LeadStatus } from "@/lib/api";
import { DATE_LOCALES } from "@/lib/format";
import { displayPhone } from "@/lib/phone";
import { matchesText } from "./matchesText";

const STATUSES: LeadStatus[] = ["new", "in_progress", "done"];

const SUBJECT_KEYS: Record<string, string> = {
  "product-inquiry": "contact.subjectOptions.productInquiry",
  "design-consultation": "contact.subjectOptions.designConsultation",
  "showroom-visit": "contact.subjectOptions.showroomVisit",
};

interface AdminLeadsProps {
  leads: Lead[];
  loading: boolean;
  updatingId: string | null;
  onStatusChange: (lead: Lead, status: LeadStatus) => void;
}

/** Requests from the forms of the site. */
export function AdminLeads({ leads, loading, updatingId, onStatusChange }: AdminLeadsProps) {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");

  const filtered = leads.filter(
    (lead) =>
      matchesText(search, [lead.name, lead.phone, lead.email, lead.message]) &&
      (statusFilter === "all" || lead.status === statusFilter)
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.leadsManagement")}</h2>
        <p className="admin-page-desc">{t("admin.leadsDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <h3 className="admin-card-title">
            {t("admin.leads")} ({filtered.length})
          </h3>
          <div className="inventory-controls" style={{ marginBottom: 0, flex: 1, maxWidth: 460 }}>
            <div className="inventory-search">
              <Search size={16} />
              <input
                type="text"
                placeholder={t("admin.searchLeads")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="inventory-search-input"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | LeadStatus)}
              className="inventory-filter-select"
            >
              <option value="all">{t("admin.allStatuses")}</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`admin.leadStatuses.${s}`)}
                </option>
              ))}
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
              <Inbox size={48} />
              <p>{t(leads.length === 0 ? "admin.noLeads" : "admin.nothingFound")}</p>
            </div>
          ) : (
            filtered.map((lead) => (
              <div key={lead._id} className="admin-list-item" style={{ alignItems: "flex-start" }}>
                <div className="admin-list-item-info">
                  <p className="admin-list-item-title">
                    {lead.name}, <a href={`tel:${lead.phone}`}>{displayPhone(lead.phone)}</a>
                    {!lead.notifiedAt && (
                      <span className="admin-badge admin-badge-red" style={{ marginLeft: 8 }}>
                        {t("admin.notInTelegram")}
                      </span>
                    )}
                  </p>
                  <p className="admin-list-item-desc">
                    {[
                      new Date(lead.createdAt).toLocaleString(DATE_LOCALES[language], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }),
                      t(SUBJECT_KEYS[lead.subject] ?? "contact.subjectOptions.other"),
                      lead.email,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p style={{ fontSize: 14, marginTop: 6, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                    {lead.message}
                  </p>
                </div>

                <div className="admin-list-item-actions">
                  <select
                    value={lead.status}
                    onChange={(e) => onStatusChange(lead, e.target.value as LeadStatus)}
                    disabled={updatingId === lead._id}
                    className="inventory-filter-select"
                    aria-label={`${lead.name}: ${t("admin.leads")}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t(`admin.leadStatuses.${s}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
