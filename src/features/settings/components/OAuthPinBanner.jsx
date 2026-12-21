/**
 * Subtle, Dismissible OAuth Chat PIN Banner (E2EE Option 2)
 * - First OAuth login without backup: prompts to set a 6-digit Chat PIN ([Set PIN] / [Not now]).
 * - New-device OAuth login with backup but no local key: inline 6-digit PIN unlock ([Unlock] / [Skip for now]).
 * Never blocks login or chat navigation.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Lock, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/common/Button";
import { authStore } from "@/features/auth/store/authStore";
import { userApi } from "@/features/user/api/userApi";
import { queryKeys } from "@/constants/queryKeys";
import { ROUTE_BUILDERS } from "@/constants/routes";
import {
  isE2EESupported,
  unwrapPrivateKeyWithPassphrase,
  importPublicKeySpki,
} from "@/services/crypto/e2eeService";
import { cryptoKeyStore } from "@/services/crypto/cryptoKeyStore";

const DISMISS_KEY = "samvox_oauth_pin_banner_dismissed";

export function OAuthPinBanner() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = authStore((state) => state.user);
  const currentUserId = currentUser?.id || currentUser?._id;
  const isOAuthUser = Boolean(
    currentUser?.authProvider && currentUser.authProvider !== "local"
  );

  const [mode, setMode] = useState(null); // "setup" | "unlock" | null
  const [backupBlob, setBackupBlob] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    if (!isOAuthUser || !currentUserId || !isE2EESupported()) return undefined;
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return undefined;

    let cancelled = false;
    (async () => {
      try {
        const [localKey, res] = await Promise.all([
          cryptoKeyStore.getIdentityKey(currentUserId),
          userApi.getKeyBackup().catch(() => null),
        ]);
        if (cancelled) return;
        const backup = res?.data ?? res;
        const hasBackup = Boolean(backup?.ciphertext && backup?.salt && backup?.iv);
        if (!hasBackup) {
          setMode("setup");
        } else if (!localKey?.privateKey) {
          setBackupBlob(backup);
          setMode("unlock");
        }
      } catch {
        // Non-blocking
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOAuthUser, currentUserId]);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setMode(null);
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!backupBlob || !currentUserId || pin.length < 8) return;
    setError("");
    setIsWorking(true);
    try {
      const restoredPrivateKey = await unwrapPrivateKeyWithPassphrase(backupBlob, pin);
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
      await queryClient.invalidateQueries({ queryKey: queryKeys.chats.all() });
      await queryClient.invalidateQueries({ queryKey: ["messages"] });
      toast.success(t("settings.security.e2eeBackup.restoreSuccess"));
      setMode(null);
    } catch {
      setError(t("settings.security.e2eeBackup.pinUnlockFailed"));
    } finally {
      setIsWorking(false);
    }
  };

  if (!mode) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)]"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Lock className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
        <span className="truncate">
          {mode === "setup"
            ? t("settings.security.e2eeBackup.oauthBannerSetup")
            : t("settings.security.e2eeBackup.oauthBannerUnlock")}
        </span>
      </div>

      {mode === "setup" ? (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTE_BUILDERS.settingsTab("security"))}
            className="h-7 px-2.5 text-[11px] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
          >
            {t("settings.security.e2eeBackup.setPinAction")}
          </Button>
          <button
            type="button"
            onClick={handleDismiss}
            className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            {t("settings.security.e2eeBackup.notNow")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleUnlock} className="flex items-center gap-2 shrink-0">
          <input
            type="password"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError("");
            }}
            placeholder="••••••••"
            aria-label={t("settings.security.e2eeBackup.pinLabel")}
            className="w-20 h-7 px-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs text-center tracking-widest focus:outline-none focus:border-[var(--brand-primary)]"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isWorking}
            disabled={pin.length < 8 || isWorking}
            className="h-7 px-2.5 text-[11px] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
          >
            {t("settings.security.e2eeBackup.unlockButton")}
          </Button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={t("settings.security.e2eeBackup.skipForNow")}
            className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
          >
            <span>{t("settings.security.e2eeBackup.skipForNow")}</span>
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {error && <span className="text-[11px] text-[var(--destructive)]">{error}</span>}
        </form>
      )}
    </div>
  );
}

export default OAuthPinBanner;
