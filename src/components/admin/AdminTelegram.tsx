import { useState, useEffect, useCallback } from "react";
import { Send, RefreshCw, Link2, Unlink, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import {
  getTelegramStatus,
  sendTelegramTestMessage,
  setupTelegramWebhook,
  removeTelegramWebhook,
  type TelegramStatus,
} from "@/lib/api";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useToast } from "@/hooks/use-toast";

export function AdminTelegram() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTelegramStatus();
      setStatus(data);
    } catch (err) {
      toast({
        title: t("admin.loadFailed"),
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleTestMessage = async () => {
    setBusy("test");
    try {
      await sendTelegramTestMessage();
      toast({ title: t("admin.testSent") });
    } catch (err) {
      toast({
        title: t("admin.testFailed"),
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleSetupWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookUrl.trim()) return;
    setBusy("setup");
    try {
      await setupTelegramWebhook(webhookUrl.trim(), false);
      toast({ title: t("admin.webhookSet") });
      await loadStatus();
    } catch (err) {
      toast({
        title: t("admin.saveFailed"),
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleRemoveWebhook = async () => {
    if (!window.confirm(t("admin.confirmRemoveWebhook"))) return;
    setBusy("remove");
    try {
      await removeTelegramWebhook();
      toast({ title: t("admin.webhookRemoved") });
      await loadStatus();
    } catch (err) {
      toast({
        title: t("admin.deleteFailed"),
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  // The API answers "***configured***" or "not set" instead of the value itself.
  const isSet = (value: string) => t(value === "not set" ? "admin.isNotSet" : "admin.isSet");

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">{t("admin.telegram")}</h2>
        <p className="admin-page-desc">{t("admin.telegramDesc")}</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">{t("admin.botStatus")}</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={loadStatus}
              disabled={loading}
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              {t("admin.refresh")}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={handleTestMessage}
              disabled={busy !== null || !status?.configured}
            >
              {busy === "test" ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {t("admin.sendTest")}
            </button>
          </div>
        </div>

        <div className="admin-card-body">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={32} className="animate-spin" />
              <p>{t("admin.loading")}</p>
            </div>
          ) : status ? (
            <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {status.connection_test?.success ? (
                  <CheckCircle2 size={18} color="#16a34a" />
                ) : (
                  <AlertCircle size={18} color="#dc2626" />
                )}
                <strong>{t("admin.connection")}:</strong>
                <span>{t(status.connection_test?.success ? "admin.connected" : "admin.notConnected")}</span>
                {status.connection_test?.bot?.username && (
                  <span className="admin-badge admin-badge-blue">
                    @{status.connection_test.bot.username}
                  </span>
                )}
              </div>
              <p>
                <strong>{t("admin.botToken")}:</strong> {isSet(status.bot_token)}
              </p>
              <p>
                <strong>{t("admin.groupChat")}:</strong> {isSet(status.group_chat_id)}
              </p>
              <p>
                <strong>{t("admin.webhookAddress")}:</strong> {isSet(status.webhook_url)}
              </p>
            </div>
          ) : (
            <p>{t("admin.loadFailed")}</p>
          )}
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 20 }}>
        <div className="admin-card-header">
          <h3 className="admin-card-title">{t("admin.webhookSettings")}</h3>
          <button
            type="button"
            className="admin-btn admin-btn-sm admin-btn-danger"
            onClick={handleRemoveWebhook}
            disabled={busy !== null}
          >
            {busy === "remove" ? <Loader2 size={14} className="animate-spin" /> : <Unlink size={14} />}
            {t("admin.removeWebhook")}
          </button>
        </div>
        <div className="admin-card-body">
          <form onSubmit={handleSetupWebhook} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              type="url"
              className="admin-input"
              placeholder="https://your-api-domain.com/api/telegram/webhook"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              style={{ flex: 1, minWidth: 260 }}
              required
            />
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={busy !== null || !webhookUrl.trim()}
            >
              {busy === "setup" ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
              {t("admin.setWebhook")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
