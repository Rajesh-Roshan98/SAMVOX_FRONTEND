/**
 * Account Security & Multi-Device Hardware Session Settings Panel
 * Maps to PATCH /api/v1/settings/security and mounts Phase 7 SessionListModal.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Smartphone, ChevronRight, ShieldCheck } from "lucide-react";
import { SessionListModal } from "@/features/session/components/SessionListModal";

const SECURITY_TOGGLES = [
  {
    key: "twoFactorEnabled",
    labelKey: "settings.security.twoFactor",
    descKey: "settings.security.twoFactorDesc",
    comingSoon: true,
  },
  {
    key: "loginAlerts",
    labelKey: "settings.security.loginAlerts",
    descKey: "settings.security.loginAlertsDesc",
  },
  {
    key: "deviceNotifications",
    labelKey: "settings.security.deviceNotifications",
    descKey: "settings.security.deviceNotificationsDesc",
  },
];

export function SecuritySettings({ security = {}, onUpdate }) {
  const { t } = useTranslation();
  const [isSessionsOpen, setIsSessionsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.security.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.security.subtitle")}
        </p>
      </div>

      {/* Security Toggles */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {SECURITY_TOGGLES.map((item) => (
          <label
            key={item.key}
            className={`flex items-center justify-between gap-3 p-3.5 ${
              item.comingSoon ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {t(item.labelKey)}
                </p>
                {item.comingSoon && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border border-[var(--brand-primary)]/30">
                    {t("common.comingSoon")}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {t(item.descKey)}
              </p>
            </div>
            <input
              type="checkbox"
              disabled={Boolean(item.comingSoon)}
              checked={item.comingSoon ? false : Boolean(security[item.key])}
              onChange={(e) =>
                !item.comingSoon && onUpdate?.({ [item.key]: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer disabled:cursor-not-allowed shrink-0"
            />
          </label>
        ))}

        {/* Session Idle Timeout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.security.sessionTimeout")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.security.sessionTimeoutDesc")}
            </p>
          </div>
          <select
            value={security.sessionTimeout || "never"}
            onChange={(e) => onUpdate?.({ sessionTimeout: e.target.value })}
            className="sm:w-36 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="immediately">{t("settings.security.timeouts.immediately")}</option>
            <option value="1min">{t("settings.security.timeouts.1min")}</option>
            <option value="15min">{t("settings.security.timeouts.15min")}</option>
            <option value="never">{t("settings.security.timeouts.never")}</option>
          </select>
        </div>
      </div>

      {/* Active Hardware Sessions Launcher */}
      <button
        type="button"
        onClick={() => setIsSessionsOpen(true)}
        className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-[var(--text-primary)]">
                {t("settings.security.manageDevices")}
              </p>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.security.manageDevicesDesc")}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
      </button>

      <SessionListModal
        isOpen={isSessionsOpen}
        onClose={() => setIsSessionsOpen(false)}
      />
    </div>
  );
}

export default SecuritySettings;