/**
 * Encrypted Chat Backup & Recovery Card (E2EE Option 2)
 * - Local (email/password) users: shows "Auto-synced with your password" status pill + optional Recovery Code download.
 * - OAuth (Google/GitHub) users: shows "Protected by Chat PIN" status pill + 6-digit Chat PIN setup/update form.
 * - Passphrase/PIN and plaintext private keys NEVER leave the user's device.
 */

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Lock, ShieldCheck, CheckCircle2, Download, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { authStore } from "@/features/auth/store/authStore";
import { userApi } from "@/features/user/api/userApi";
import { queryKeys } from "@/constants/queryKeys";
import {
  isE2EESupported,
  createBackedUpKeyPair,
  unwrapPrivateKeyWithPassphrase,
  importPublicKeySpki,
} from "@/services/crypto/e2eeService";
import { cryptoKeyStore } from "@/services/crypto/cryptoKeyStore";

function generateRecoveryCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  let chars = "";
  for (let i = 0; i < bytes.length; i += 1) {
    chars += alphabet[bytes[i] % alphabet.length];
  }
  return `SAMVOX-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}-${chars.slice(12, 16)}`;
}

function downloadRecoveryCodeFile(code, email) {
  const content = [
    "SAMVOX Encrypted Chat Recovery Code",
    "====================================",
    "",
    `Account: ${email || "Your SAMVOX Account"}`,
    `Recovery Code: ${code}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "Keep this code somewhere safe. You can use it if you ever forget your password",
    "or Chat PIN to unlock older end-to-end encrypted chats. SAMVOX cannot recover this code for you.",
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "samvox-recovery-code.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function EncryptedBackupCard() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const currentUser = authStore((state) => state.user);
  const currentUserId = currentUser?.id || currentUser?._id;
  const isOAuthUser = Boolean(
    currentUser?.authProvider && currentUser.authProvider !== "local"
  );

  const supported = isE2EESupported();

  const [backupBlob, setBackupBlob] = useState(null);
  const [hasLoadedStatus, setHasLoadedStatus] = useState(!currentUserId || !supported);
  const [isPinFormOpen, setIsPinFormOpen] = useState(false);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [restoreSecret, setRestoreSecret] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!currentUserId || !supported) {
      return undefined;
    }

    userApi
      .getKeyBackup()
      .then((res) => {
        if (cancelled) return;
        const data = res?.data ?? res;
        setBackupBlob(data?.ciphertext && data?.salt && data?.iv ? data : null);
      })
      .catch(() => {
        if (!cancelled) setBackupBlob(null);
      })
      .finally(() => {
        if (!cancelled) setHasLoadedStatus(true);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, supported]);

  const handleSavePin = async (e) => {
    e.preventDefault();
    setInlineError("");
    if (!currentUserId || !supported) return;

    if (!pin || pin.length < 8) {
      setInlineError(t("settings.security.e2eeBackup.pinErrorLength"));
      return;
    }
    if (pin !== confirmPin) {
      setInlineError(t("settings.security.e2eeBackup.pinErrorMismatch"));
      return;
    }

    setIsWorking(true);
    try {
      const { privateKey, publicKey, publicKeySpki, backup } =
        await createBackedUpKeyPair(pin, { minLength: 8, backupType: "pin" });

      await userApi.saveKeyBackup({ ...backup, backupType: "pin", slot: "primary" });
      await userApi.publishPublicKey({ publicKey: publicKeySpki, keyVersion: 1 });
      await cryptoKeyStore.saveIdentityKey({
        userId: currentUserId,
        privateKey,
        publicKey,
        publicKeySpki,
        keyVersion: 1,
      });
      cryptoKeyStore.clearPeerCache();

      setBackupBlob({ ...backup, backupType: "pin" });
      setPin("");
      setConfirmPin("");
      setIsPinFormOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.chats.all() });
      toast.success(t("settings.security.e2eeBackup.pinSaved"));
    } catch (err) {
      setInlineError(err?.message || t("settings.security.e2eeBackup.backupFailed"));
    } finally {
      setIsWorking(false);
    }
  };

  const handleDownloadRecoveryCode = async () => {
    setInlineError("");
    if (!currentUserId || !supported) return;

    setIsWorking(true);
    try {
      const code = generateRecoveryCode();
      const { privateKey, publicKey, publicKeySpki, backup } =
        await createBackedUpKeyPair(code, {
          minLength: 8,
          backupType: "recovery_code",
        });

      await userApi.saveKeyBackup({
        ...backup,
        backupType: "recovery_code",
        slot: "recovery",
      });

      const existing = await cryptoKeyStore.getIdentityKey(currentUserId);
      if (!existing?.privateKey) {
        await userApi.publishPublicKey({ publicKey: publicKeySpki, keyVersion: 1 });
        await cryptoKeyStore.saveIdentityKey({
          userId: currentUserId,
          privateKey,
          publicKey,
          publicKeySpki,
          keyVersion: 1,
        });
      }

      downloadRecoveryCodeFile(code, currentUser?.email);
      toast.success(t("settings.security.e2eeBackup.recoveryCodeDownloaded"));
    } catch (err) {
      setInlineError(err?.message || t("settings.security.e2eeBackup.backupFailed"));
    } finally {
      setIsWorking(false);
    }
  };

  const handleRestoreBackup = async (e) => {
    e.preventDefault();
    setInlineError("");
    if (!backupBlob || !currentUserId || !supported || !restoreSecret) return;

    setIsWorking(true);
    try {
      const restoredPrivateKey = await unwrapPrivateKeyWithPassphrase(
        backupBlob,
        restoreSecret
      );
      let publicKeySpki = null;
      let publicKey = null;
      try {
        const pkRes = await userApi.getPublicKey(currentUserId);
        const pkData = pkRes?.data ?? pkRes;
        if (pkData?.publicKey) {
          publicKeySpki = pkData.publicKey;
          publicKey = await importPublicKeySpki(publicKeySpki);
        }
      } catch {
        // Non-fatal
      }
      await cryptoKeyStore.saveIdentityKey({
        userId: currentUserId,
        privateKey: restoredPrivateKey,
        publicKey,
        publicKeySpki,
        keyVersion: backupBlob.version || 1,
      });
      cryptoKeyStore.clearPeerCache();
      setRestoreSecret("");
      setIsRestoreOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.chats.all() });
      await queryClient.invalidateQueries({ queryKey: ["messages"] });
      toast.success(t("settings.security.e2eeBackup.restoreSuccess"));
    } catch (err) {
      setInlineError(err?.message || t("settings.security.e2eeBackup.restoreFailed"));
    } finally {
      setIsWorking(false);
    }
  };

  if (!supported) return null;

  const hasBackup = Boolean(backupBlob);
  const statusLabel = isOAuthUser
    ? hasBackup
      ? t("settings.security.e2eeBackup.statusPinProtected")
      : t("settings.security.e2eeBackup.statusNone")
    : t("settings.security.e2eeBackup.statusAutoSynced");
  const isProtected = !isOAuthUser || hasBackup;

  return (
    <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <span className="p-2 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] shrink-0">
            <Lock className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t("settings.security.e2eeBackup.title")}
              </p>
              {hasLoadedStatus && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    isProtected
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                      : "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-default)]"
                  }`}
                >
                  {isProtected && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                  {statusLabel}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              {isOAuthUser
                ? t("settings.security.e2eeBackup.oauthSubtitle")
                : t("settings.security.e2eeBackup.autoSyncSubtitle")}
            </p>
          </div>
        </div>

        {/* Single primary action button for OAuth users */}
        {isOAuthUser && (
          <Button
            type="button"
            variant={hasBackup ? "outline" : "primary"}
            size="sm"
            onClick={() => {
              setIsPinFormOpen((prev) => !prev);
              setIsRestoreOpen(false);
              setInlineError("");
            }}
            className={
              hasBackup
                ? "shrink-0"
                : "shrink-0 bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
            }
          >
            {isPinFormOpen
              ? t("common.cancel")
              : hasBackup
                ? t("settings.security.e2eeBackup.updatePinButton")
                : t("settings.security.e2eeBackup.setPinButton")}
          </Button>
        )}
      </div>

      {inlineError && (
        <p role="alert" className="px-3.5 py-2.5 text-xs font-medium text-[var(--destructive)]">
          {inlineError}
        </p>
      )}

      {/* Step 1: OAuth Chat PIN Setup / Update Form (collapsed until clicked) */}
      {isOAuthUser && isPinFormOpen && (
        <form onSubmit={handleSavePin} className="p-3.5 space-y-3 bg-[var(--bg-subtle)]/30">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={t("settings.security.e2eeBackup.pinLabel")}
              type="password"
              placeholder="••••••••"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (inlineError) setInlineError("");
              }}
            />
            <Input
              label={t("settings.security.e2eeBackup.confirmPinLabel")}
              type="password"
              placeholder="••••••••"
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value);
                if (inlineError) setInlineError("");
              }}
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isWorking}
              disabled={pin.length < 8 || confirmPin.length < 8 || isWorking}
              className="gap-1.5 bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              {hasBackup
                ? t("settings.security.e2eeBackup.updatePinButton")
                : t("settings.security.e2eeBackup.setPinButton")}
            </Button>
          </div>
        </form>
      )}

      {/* Step 2: Recovery Code — only shown once a backup exists (or for password users) */}
      {(!isOAuthUser || hasBackup) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldCheck
              className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t("settings.security.e2eeBackup.recoveryCodeTitle")}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {isOAuthUser
                  ? "Save a backup code in case you ever forget your Chat PIN."
                  : t("settings.security.e2eeBackup.recoveryCodeDesc")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isOAuthUser && hasBackup && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsRestoreOpen((prev) => !prev);
                  setIsPinFormOpen(false);
                }}
              >
                {t("settings.security.e2eeBackup.unlockButton")}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isWorking}
              onClick={handleDownloadRecoveryCode}
              className="gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {t("settings.security.e2eeBackup.downloadRecoveryCode")}
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Optional Restore Form (collapsed until clicked) */}
      {isOAuthUser && hasBackup && isRestoreOpen && (
        <form onSubmit={handleRestoreBackup} className="p-3.5 space-y-3 bg-[var(--bg-subtle)]/30">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {t("settings.security.e2eeBackup.restoreTitle")}
          </p>
          <PasswordInput
            label={t("settings.security.e2eeBackup.pinLabel")}
            placeholder="••••••••"
            value={restoreSecret}
            onChange={(e) => {
              setRestoreSecret(e.target.value);
              if (inlineError) setInlineError("");
            }}
          />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            isLoading={isWorking}
            disabled={!restoreSecret || isWorking}
            className="gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {t("settings.security.e2eeBackup.unlockButton")}
          </Button>
        </form>
      )}
    </div>
  );
}

export default EncryptedBackupCard;
