import { useState, useEffect, useCallback } from "react";
import { Send, RefreshCw, Link2, Unlink, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import {
  getTelegramStatus,
  sendTelegramTestMessage,
  setupTelegramWebhook,
  removeTelegramWebhook,
  type TelegramStatus,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function AdminTelegram() {
  const { toast } = useToast();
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
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to load Telegram status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleTestMessage = async () => {
    setBusy("test");
    try {
      const res = await sendTelegramTestMessage();
      toast({ title: "Success", description: res.message || "Test message sent" });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to send test message",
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
      const res = await setupTelegramWebhook(webhookUrl.trim(), false);
      toast({ title: "Success", description: res.message || "Webhook configured" });
      await loadStatus();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to set webhook",
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleRemoveWebhook = async () => {
    setBusy("remove");
    try {
      const res = await removeTelegramWebhook();
      toast({ title: "Success", description: res.message || "Webhook removed" });
      await loadStatus();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to remove webhook",
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Telegram Bot</h2>
        <p className="admin-page-desc">Monitor bot connection, test notifications, and manage webhook</p>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">Bot Status</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={loadStatus}
              disabled={loading}
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Refresh
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={handleTestMessage}
              disabled={busy !== null || !status?.configured}
            >
              {busy === "test" ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Send Test Message
            </button>
          </div>
        </div>

        <div className="admin-card-body">
          {loading ? (
            <div className="admin-empty">
              <Loader2 size={32} className="animate-spin" />
              <p>Checking Telegram connection...</p>
            </div>
          ) : status ? (
            <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {status.connection_test?.success ? (
                  <CheckCircle2 size={18} color="#16a34a" />
                ) : (
                  <AlertCircle size={18} color="#dc2626" />
                )}
                <strong>Connection:</strong>
                <span>{status.connection_test?.message || "Unknown"}</span>
                {status.connection_test?.bot?.username && (
                  <span className="admin-badge admin-badge-blue">
                    @{status.connection_test.bot.username}
                  </span>
                )}
              </div>
              <p>
                <strong>Bot Token:</strong> {status.bot_token}
              </p>
              <p>
                <strong>Group Chat ID:</strong> {status.group_chat_id}
              </p>
              <p>
                <strong>Webhook Env:</strong> {status.webhook_url}
              </p>
            </div>
          ) : (
            <p>Unable to load status.</p>
          )}
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 20 }}>
        <div className="admin-card-header">
          <h3 className="admin-card-title">Webhook Configuration</h3>
          <button
            type="button"
            className="admin-btn admin-btn-sm admin-btn-danger"
            onClick={handleRemoveWebhook}
            disabled={busy !== null}
          >
            {busy === "remove" ? <Loader2 size={14} className="animate-spin" /> : <Unlink size={14} />}
            Remove Webhook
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
              Set Webhook
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
