/**
 * Account Lifecycle, Data & Storage Quality, GDPR Export & Reset Settings Panel
 * Maps to PATCH /settings/data-storage, POST /settings/export-data, and POST /settings/reset.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Download, RotateCcw, HardDrive, UserX, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { TextArea } from "@/components/common/TextArea";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function AccountSettings({
  dataAndStorage = {},
  isResetting,
  isExportingData,
  onUpdateDataStorage,
  onRequestExport,
  onResetSettings,
}) {
  const { t } = useTranslation();
  const {
    deleteAccount,
    isDeletingAccount,
    verifyIdentity,
    isVerifyingIdentity,
    sendStepUpOtp,
    isSendingStepUpOtp,
  } = useAuth();

  const [exportFormat, setExportFormat] = useState("html");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [verifyMethod, setVerifyMethod] = useState("password");
  const [exportPassword, setExportPassword] = useState("");
  const [exportOtp, setExportOtp] = useState("");
  const [verificationToken, setVerificationToken] = useState("");

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleCloseExportModal = () => {
    if (isVerifyingIdentity || isExportingData) return;
    setIsExportModalOpen(false);
    setVerifyMethod("password");
    setExportPassword("");
    setExportOtp("");
    setVerificationToken("");
  };

  const handleVerifyExportIdentity = async (e) => {
    e.preventDefault();
    try {
      const res = await verifyIdentity({
        method: verifyMethod,
        password: verifyMethod === "password" ? exportPassword : undefined,
        otp: verifyMethod === "otp" ? exportOtp : undefined,
      });
      const token = res?.verificationToken || res?.data?.verificationToken;
      if (token) {
        setVerificationToken(token);
      }
    } catch {
      // Error toast is handled by useAuth mutation onError
    }
  };

  const handleFinalExportSubmit = async () => {
    if (!verificationToken) return;
    try {
      await onRequestExport?.({ format: exportFormat, verificationToken });
      handleCloseExportModal();
    } catch (error) {
      const status = error?.status || error?.response?.status;
      if (status === 403) {
        setVerificationToken("");
      }
    }
  };
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteReason, setDeleteReason] = useState("");

  const handleConfirmReset = async () => {
    await onResetSettings?.();
    setIsResetConfirmOpen(false);
  };

  const handleCloseDeleteModal = () => {
    if (isDeletingAccount) return;
    setIsDeleteConfirmOpen(false);
    setDeletePassword("");
    setDeleteReason("");
  };

  const handleConfirmDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) return;
    await deleteAccount({ password: deletePassword, reason: deleteReason });
    handleCloseDeleteModal();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.account.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.account.subtitle")}
        </p>
      </div>

      {/* Data & Storage Quality */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div className="flex items-start gap-2.5">
            <HardDrive className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t("settings.account.uploadQuality")}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {t("settings.account.uploadQualityDesc")}
              </p>
            </div>
          </div>
          <select
            value={dataAndStorage.mediaUploadQuality || "standard"}
            onChange={(e) =>
              onUpdateDataStorage?.({ mediaUploadQuality: e.target.value })
            }
            className="sm:w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="standard">{t("settings.account.uploadQualities.auto")}</option>
            <option value="hd">{t("settings.account.uploadQualities.hd")}</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.account.lowData")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.account.lowDataDesc")}
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(dataAndStorage.lowDataUsageCalls)}
            onChange={(e) =>
              onUpdateDataStorage?.({ lowDataUsageCalls: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* GDPR Data Export */}
      <div className="p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-[var(--text-primary)]">
            {t("settings.account.exportTitle")}
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {t("settings.account.exportDesc")}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="whitespace-nowrap shrink-0"
          onClick={() => setIsExportModalOpen(true)}
        >
          <Download className="w-3.5 h-3.5 mr-1.5 shrink-0" />
          {t("settings.account.requestExport")}
        </Button>
      </div>

      {/* Two-Step Verified Data Export Modal */}
      <Modal
        isOpen={isExportModalOpen}
        onClose={handleCloseExportModal}
        title={t("settings.account.exportModalTitle")}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {t("settings.account.exportModalDesc")}
          </p>

          {/* Step 1: Format Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.account.exportFormatLabel")}
            </label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { value: "html", label: t("settings.account.exportFormatHtml") },
                { value: "json", label: t("settings.account.exportFormatJson") },
              ].map((opt) => {
                const isLocked = Boolean(verificationToken);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                      isLocked ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                    } ${
                      exportFormat === opt.value
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="gdprExportFormat"
                      value={opt.value}
                      checked={exportFormat === opt.value}
                      disabled={isLocked}
                      onChange={() => !isLocked && setExportFormat(opt.value)}
                      className="accent-[var(--brand-primary)] disabled:cursor-not-allowed"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Step 2: Identity Verification or Verified Confirmation */}
          {!verificationToken ? (
            <form onSubmit={handleVerifyExportIdentity} className="space-y-3 pt-1 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("settings.account.exportVerifyLabel")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVerifyMethod((m) => (m === "password" ? "otp" : "password"));
                    setExportPassword("");
                    setExportOtp("");
                  }}
                  className="text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
                >
                  {verifyMethod === "password"
                    ? t("settings.account.exportUseOtpLink")
                    : t("settings.account.exportUsePasswordLink")}
                </button>
              </div>

              {verifyMethod === "password" ? (
                <PasswordInput
                  label={t("settings.account.deletePasswordLabel")}
                  placeholder={t("settings.account.deletePasswordPlaceholder")}
                  value={exportPassword}
                  onChange={(e) => setExportPassword(e.target.value)}
                  required
                />
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-end">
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
                    value={exportOtp}
                    onChange={(e) => setExportOtp(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleCloseExportModal}>
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={verifyMethod === "password" ? !exportPassword : exportOtp.length < 6}
                  isLoading={isVerifyingIdentity}
                >
                  {verifyMethod === "password"
                    ? t("settings.account.exportVerifyPasswordBtn")
                    : t("settings.account.exportVerifyOtpBtn")}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span>
                  {t("settings.account.exportVerifiedSuccess", {
                    format: exportFormat.toUpperCase(),
                  })}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleCloseExportModal}>
                  {t("common.cancel")}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={isExportingData}
                  onClick={handleFinalExportSubmit}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  {t("settings.account.exportFinalButton", {
                    format: exportFormat.toUpperCase(),
                  })}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Reset Preferences */}
      <div className="p-4 rounded-2xl border border-rose-500/25 bg-rose-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-rose-500">
            {t("settings.account.resetTitle")}
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {t("settings.account.resetDesc")}
          </p>
        </div>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="whitespace-nowrap shrink-0"
          isLoading={isResetting}
          onClick={() => setIsResetConfirmOpen(true)}
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5 shrink-0" />
          {t("settings.account.resetDefaults")}
        </Button>
      </div>

      {/* Delete Account Danger Zone */}
      <div className="p-4 rounded-2xl border border-rose-500/35 bg-rose-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-rose-500">
            {t("settings.account.deleteTitle")}
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {t("settings.account.deleteDesc")}
          </p>
        </div>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="whitespace-nowrap shrink-0"
          onClick={() => setIsDeleteConfirmOpen(true)}
        >
          <UserX className="w-3.5 h-3.5 mr-1.5 shrink-0" />
          {t("settings.account.deleteButton")}
        </Button>
      </div>

      {/* Delete Account Confirmation Modal */}
      <Modal
        isOpen={isDeleteConfirmOpen}
        onClose={handleCloseDeleteModal}
        title={t("settings.account.deleteConfirmTitle")}
        size="sm"
      >
        <form onSubmit={handleConfirmDeleteAccount} className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {t("settings.account.deleteConfirmDesc")}
          </p>

          <PasswordInput
            label={t("settings.account.deletePasswordLabel")}
            placeholder={t("settings.account.deletePasswordPlaceholder")}
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            required
          />

          <TextArea
            label={t("settings.account.deleteReasonLabel")}
            placeholder={t("settings.account.deleteReasonPlaceholder")}
            rows={2}
            maxLength={300}
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
          />

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDeletingAccount}
              onClick={handleCloseDeleteModal}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              disabled={!deletePassword}
              isLoading={isDeletingAccount}
            >
              {t("settings.account.confirmDelete")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title={t("settings.account.resetConfirmTitle")}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {t("settings.account.resetConfirmDesc")}
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsResetConfirmOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isResetting}
              onClick={handleConfirmReset}
            >
              {t("settings.account.confirmReset")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default AccountSettings;