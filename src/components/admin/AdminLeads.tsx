import { useState } from "react";
import { Inbox, Loader2, Paperclip, Search } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { toast } from "@/hooks/use-toast";
import { getLeadFile, type Lead, type LeadFile, type LeadStatus } from "@/lib/api";
import { DATE_LOCALES } from "@/lib/format";
import { displayPhone } from "@/lib/phone";
import { matchesText } from "./matchesText";

const STATUSES: LeadStatus[] = ["new", "in_progress", "done"];

const SUBJECT_KEYS: Record<string, string> = {
  "product-inquiry": "contact.subjectOptions.productInquiry",
  "design-consultation": "contact.subjectOptions.designConsultation",
  "showroom-visit": "contact.subjectOptions.showroomVisit",
};

const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Models of the calculation that the customer sent. */
function LeadItems({ items }: { items: NonNullable<Lead["items"]> }) {
  const { t } = useLanguage();
  return (
    <ol className="lead-items">
      {items.map((item, index) => (
        <li key={index}>
          {item.slug ? (
            <a href={`/product/${item.slug}`} target="_blank" rel="noopener noreferrer">
              {item.name}
            </a>
          ) : (
            <span>{item.name}</span>
          )}
          <b>{t("admin.pieces", { count: item.quantity })}</b>
          <span className="lead-items__details">
            {[item.sku, item.size, item.material, item.color, item.note].filter(Boolean).join(" · ")}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Floor plans and lists sent with the request. */
function LeadFiles({ leadId, files }: { leadId: string; files: LeadFile[] }) {
  const { t } = useLanguage();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const download = async (file: LeadFile) => {
    setLoadingId(file.id);
    try {
      const url = URL.createObjectURL(await getLeadFile(leadId, file.id));
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      // The browser reads the address a moment after the click.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast({ title: t("admin.fileFailed"), variant: "destructive" });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="lead-files">
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          className="admin-btn admin-btn-sm"
          onClick={() => download(file)}
          disabled={loadingId === file.id}
          aria-label={t("admin.fileDownload", { name: file.name })}
        >
          <Paperclip />
          <span className="lead-files__name">{file.name}</span> {fileSize(file.size)}
        </button>
      ))}
    </div>
  );
}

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
      matchesText(search, [
        lead.name,
        lead.phone,
        lead.email,
        lead.message,
        ...(lead.items ?? []).flatMap((item) => [item.name, item.sku]),
      ]) &&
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
                  {lead.message && (
                    <p style={{ fontSize: 14, marginTop: 6, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                      {lead.message}
                    </p>
                  )}
                  {!!lead.items?.length && <LeadItems items={lead.items} />}
                  {!!lead.files?.length && <LeadFiles leadId={lead._id} files={lead.files} />}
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
