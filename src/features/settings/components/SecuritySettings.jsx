/**
 * Account Security & Multi-Device Hardware Session Settings Panel
 * Maps to PATCH /api/v1/settings/security and mounts Phase 7 SessionListModal.
 */

import { useState } from "react";
import { Smartphone, ChevronRight, ShieldCheck } from "lucide-react";
import { SessionListModal } from "@/features/session/components/SessionListModal";

const SECURITY_TOGGLES = [
  {
    key: "twoFactorEnabled",
    label: "Two-Factor Authentication (2FA)",
    description: "Require an OTP verification step when signing in from a new device",
  },
  {
    key: "loginAlerts",
    label: "Unrecognized Login Alerts",
    description: "Notify immediately whenever your account is accessed from a new IP or browser",
  },
  {
    key: "deviceNotifications",
    label: "Device Registration Alerts",
    description: "Alert when a new hardware session is added to your active device limit",
  },
];

export function SecuritySettings({ security = {}, onUpdate }) {
  const [isSessionsOpen, setIsSessionsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Security & Active Devices
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Protect your account with multi-factor authentication and monitor active hardware sessions.
        </p>
      </div>

      {/* Security Toggles */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {SECURITY_TOGGLES.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-3 p-3.5 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {item.label}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(security[item.key])}
              onChange={(e) => onUpdate?.({ [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
            />
          </label>
        ))}

        {/* Session Idle Timeout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Session Timeout Policy
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Automatically expire inactive browser sessions
            </p>
          </div>
          <select
            value={security.sessionTimeout || "never"}
            onChange={(e) => onUpdate?.({ sessionTimeout: e.target.value })}
            className="sm:w-36 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="immediately">Immediately</option>
            <option value="1min">1 Minute</option>
            <option value="15min">15 Minutes</option>
            <option value="never">Never</option>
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
                Manage Active Device Sessions
              </p>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Inspect signed-in browsers/devices and remotely revoke access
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