/**
 * Account Security & Multi-Device Hardware Session Settings Panel
 * Maps to PATCH /api/v1/settings/security and mounts Phase 7 SessionListModal.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Smartphone, ChevronRight, ShieldCheck, KeyRound } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { SessionListModal } from "@/features/session/components/SessionListModal";
import { EncryptedBackupCard } from "./EncryptedBackupCard";
import { Modal } from "@/components/common/Modal";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { authStore } from "@/features/auth/store/authStore";
import { queryKeys } from "@/constants/queryKeys";

const SECURITY_TOGGLES = [
  {
    key: "twoFactorEnabled",
    labelKey: "settings.security.twoFactor",
    descKey: "settings.security.twoFactorDesc",
    // comingSoon: true, // Flip to false when launching 2FA to users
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = authStore((state) => state.user);
  const setUser = authStore((state) => state.setUser);
  const {
    enableTwoFactor,
    isEnablingTwoFactor,
    confirmEnableTwoFactor,
    isConfirmingTwoFactor,
    disableTwoFactor,
    isDisablingTwoFactor,
    sendStepUpOtp,
    isSendingStepUpOtp,
  } = useAuth();

  const isOAuthUser = Boolean(
    currentUser?.authProvider && currentUser.authProvider !== "local"
  );

  const [isSessionsOpen, setIsSessionsOpen] = useState(false);
  const [twoFactorModalMode, setTwoFactorModalMode] = useState(null); // "enable" | "disable" | null
  const [disableMethod, setDisableMethod] = useState("password"); // "password" | "otp"
  const [twoFactorOtp, setTwoFactorOtp] = useState("");
  const [disablePassword, setDisablePassword] = useState("");

  const isSubmittingTwoFactor = isConfirmingTwoFactor || isDisablingTwoFactor;

  const handleCloseTwoFactorModal = () => {
    if (isSubmittingTwoFactor) return;
    setTwoFactorModalMode(null);
    setTwoFactorOtp("");
    setDisablePassword("");
  };

  const handleToggleChange = async (key, checked) => {
    if (key === "twoFactorEnabled") {
      if (checked) {
        try {
          await enableTwoFactor();
          setTwoFactorOtp("");
          setTwoFactorModalMode("enable");
        } catch {
          // Error toast is handled by useAuth mutation onError
        }
      } else {
        setDisableMethod("password");
        setDisablePassword("");
        setTwoFactorOtp("");
        setTwoFactorModalMode("disable");
      }
      return;
    }
    onUpdate?.({ [key]: checked });
  };

  const handleConfirmTwoFactor = async (e) => {
    e.preventDefault();
    try {
      if (twoFactorModalMode === "enable") {
        await confirmEnableTwoFactor({ otp: twoFactorOtp });
        if (currentUser && setUser) {
          setUser({ ...currentUser, twoFactorEnabled: true });
        }
        await queryClient.invalidateQueries({ queryKey: queryKeys.settings.all() });
      } else if (twoFactorModalMode === "disable") {
        await disableTwoFactor(
          disableMethod === "otp" ? { otp: twoFactorOtp } : { password: disablePassword }
        );
        if (currentUser && setUser) {
          setUser({ ...currentUser, twoFactorEnabled: false });
        }
        await queryClient.invalidateQueries({ queryKey: queryKeys.settings.all() });
      }
      setTwoFactorModalMode(null);
      setTwoFactorOtp("");
      setDisablePassword("");
    } catch {
      // Error toast is handled by useAuth mutation onError
    }
  };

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
              disabled={Boolean(item.comingSoon) || isEnablingTwoFactor}
              checked={item.comingSoon ? false : Boolean(security[item.key])}
              onChange={(e) =>
                !item.comingSoon && handleToggleChange(item.key, e.target.checked)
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

      {/* Account Access & Devices */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setIsSessionsOpen(true)}
          className="w-full flex items-center justify-between p-3.5 hover:bg-[var(--bg-subtle)]/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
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

        {!isOAuthUser && (
          <button
            type="button"
            onClick={() => navigate(ROUTES.AUTH.CHANGE_PASSWORD)}
            className="w-full flex items-center justify-between p-3.5 hover:bg-[var(--bg-subtle)]/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("settings.security.changePassword")}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {t("settings.security.changePasswordDesc")}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
        )}
      </div>

      <SessionListModal
        isOpen={isSessionsOpen}
        onClose={() => setIsSessionsOpen(false)}
      />

      {/* E2EE Phase 3: Passphrase-Based Encrypted Key Backup & Restore */}
      <EncryptedBackupCard />
      <Modal
        isOpen={Boolean(twoFactorModalMode)}
        onClose={handleCloseTwoFactorModal}
        title={
          twoFactorModalMode === "enable"
            ? t("settings.security.enableTwoFactorTitle", "Enable Two-Factor Authentication")
            : t("settings.security.disableTwoFactorTitle", "Disable Two-Factor Authentication")
        }
        size="sm"
      >
        <form onSubmit={handleConfirmTwoFactor} className="space-y-4">
          {twoFactorModalMode === "enable" ? (
            <Input
              label={t("auth.verifyEmail.otpLabel")}
              placeholder={t("auth.verifyEmail.otpPlaceholder")}
              maxLength={6}
              value={twoFactorOtp}
              onChange={(e) => setTwoFactorOtp(e.target.value.replace(/\D/g, ""))}
              required
            />
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDisableMethod((m) => (m === "password" ? "otp" : "password"));
                    setDisablePassword("");
                    setTwoFactorOtp("");
                  }}
                  className="text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
                >
                  {disableMethod === "password"
                    ? t("settings.account.exportUseOtpLink")
                    : t("settings.account.exportUsePasswordLink")}
                </button>
              </div>

              {disableMethod === "password" ? (
                <PasswordInput
                  label={t("settings.account.deletePasswordLabel")}
                  placeholder={t("settings.account.deletePasswordPlaceholder")}
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  required
                />
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      isLoading={isSendingStepUpOtp}
                      onClick={() => sendStepUpOtp().catch(() => {})}
                    >
                      {t("settings.account.exportSendOtpBtn")}
                    </Button>
                  </div>
                  <Input
                    label={t("auth.verifyEmail.otpLabel")}
                    placeholder={t("auth.verifyEmail.otpPlaceholder")}
                    maxLength={6}
                    value={twoFactorOtp}
                    onChange={(e) => setTwoFactorOtp(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
              )}
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSubmittingTwoFactor}
              onClick={handleCloseTwoFactorModal}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                twoFactorModalMode === "enable" || disableMethod === "otp"
                  ? twoFactorOtp.length < 6
                  : !disablePassword
              }
              isLoading={isConfirmingTwoFactor || isDisablingTwoFactor}
            >
              {t("common.confirm")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default SecuritySettings;