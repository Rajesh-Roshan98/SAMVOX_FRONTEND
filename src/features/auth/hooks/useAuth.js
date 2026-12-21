/**
 * Master Authentication Facade Hook
 * Combines TanStack Query mutations with in-memory authStore and user notifications.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import i18n from "@/i18n";
import { authApi } from "../api/authApi";
import { authStore } from "../store/authStore";
import { chatStore } from "@/features/chat/store/chatStore";
import { clearCsrfToken } from "@/services/api/apiClient";
import { socketClient } from "@/services/socket/socketClient";
import { ROUTES } from "@/constants/routes";
import { userApi } from "@/features/user/api/userApi";
import {
  isE2EESupported,
  generateIdentityKeyPair,
  exportPublicKeySpki,
  createBackedUpKeyPair,
  unwrapPrivateKeyWithPassphrase,
  importPublicKeySpki,
} from "@/services/crypto/e2eeService";
import { cryptoKeyStore } from "@/services/crypto/cryptoKeyStore";

async function ensureIdentityKeyPair(userId, loginPassword = null, authProvider = "local") {
  if (!userId || !isE2EESupported()) return;
  try {
    const existing = await cryptoKeyStore.getIdentityKey(userId);
    if (existing?.privateKey && existing?.publicKeySpki) {
      return;
    }

    // Option 2: Silently unwrap password-protected backup on a new device
    if (loginPassword && authProvider === "local") {
      try {
        const res = await userApi.getKeyBackup();
        const backup = res?.data ?? res;
        if (backup?.ciphertext && backup?.salt && backup?.iv) {
          const restoredPrivateKey = await unwrapPrivateKeyWithPassphrase(backup, loginPassword);
          let publicKeySpki = null;
          let publicKey = null;
          try {
            const pkRes = await userApi.getPublicKey(userId);
            const pkData = pkRes?.data ?? pkRes;
            if (pkData?.publicKey) {
              publicKeySpki = pkData.publicKey;
              publicKey = await importPublicKeySpki(publicKeySpki);
            }
          } catch {
            // Non-fatal: privateKey restore still succeeded
          }
          await cryptoKeyStore.saveIdentityKey({
            userId,
            privateKey: restoredPrivateKey,
            publicKey,
            publicKeySpki,
            keyVersion: backup.version || 1,
          });
          cryptoKeyStore.clearPeerCache();
          return;
        }
      } catch {
        // Backup missing or password mismatch — fall through to fresh local keypair
      }
    }

    // Option 2: Auto-wrap fresh keypair with login password when available (zero extra screens)
    if (loginPassword && authProvider === "local") {
      const { privateKey, publicKey, publicKeySpki, backup } =
        await createBackedUpKeyPair(loginPassword, {
          minLength: 1,
          backupType: "password",
        });
      await cryptoKeyStore.saveIdentityKey({
        userId,
        privateKey,
        publicKey,
        publicKeySpki,
        keyVersion: 1,
      });
      await userApi.publishPublicKey({ publicKey: publicKeySpki, keyVersion: 1 });
      await userApi.saveKeyBackup({ ...backup, backupType: "password", slot: "primary" });
      return;
    }

    // OAuth or passwordless fallback: generate local non-extractable keypair
    const keyPair = await generateIdentityKeyPair({ extractable: false });
    const publicKeySpki = await exportPublicKeySpki(keyPair.publicKey);
    await cryptoKeyStore.saveIdentityKey({
      userId,
      privateKey: keyPair.privateKey,
      publicKey: keyPair.publicKey,
      publicKeySpki,
      keyVersion: 1,
    });
    await userApi.publishPublicKey({ publicKey: publicKeySpki, keyVersion: 1 });
  } catch (err) {
    // Non-blocking: transient offline/network errors must never block login
    console.warn("[E2EE] Identity key initialization skipped:", err?.message || err);
  }
}

function getAuthErrorTitle(error, defaultTitle) {
  if (error?.code === "SERVICE_UNREACHABLE") return i18n.t("toast.titles.serviceUnavailable");
  if (error?.code === "CLIENT_OFFLINE") return i18n.t("toast.titles.offline");
  if (error?.code === "REQUEST_TIMEOUT") return i18n.t("toast.titles.timeout");
  return defaultTitle;
}

export function useAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const postAuthDestination = (() => {
    const from = location.state?.from;
    if (from?.pathname) {
      return `${from.pathname}${from.search || ""}`;
    }
    const storedRedirect = sessionStorage.getItem("samvox_post_auth_redirect");
    if (storedRedirect && storedRedirect.startsWith("/") && !storedRedirect.startsWith("//")) {
      return storedRedirect;
    }
    return ROUTES.CHAT.BASE;
  })();

  const clearPostAuthRedirect = () => {
    sessionStorage.removeItem("samvox_post_auth_redirect");
  };

  const user = authStore((state) => state.user);
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const isInitializing = authStore((state) => state.isInitializing);
  const setAuth = authStore((state) => state.setAuth);
  const clearAuth = authStore((state) => state.logout);

  // 1. LOGIN MUTATION
  const loginMutation = useMutation({
    mutationFn: (credentials) => authApi.login(credentials),
    onSuccess: (data, variables) => {
      if (data?.requiresTwoFactor) {
        toast.info(i18n.t("auth.toasts.otpSent"), {
          description: i18n.t("auth.toasts.twoFactorCodeDesc"),
        });
        return;
      }
      // Backend returns ApiResponse: { user, tokens: { accessToken }, session }
      setAuth(data);
      const userId = data.user?.id || data.user?._id;
      const authProvider = data.user?.authProvider || "local";
      const loginPassword = variables?.password || null;
      if (userId) void ensureIdentityKeyPair(userId, loginPassword, authProvider);
      clearPostAuthRedirect();
      toast.success(i18n.t("auth.toasts.loginSuccess"), {
        description: data.user?.name || data.user?.username,
      });
      navigate(postAuthDestination, { replace: true });
    },
    onError: (error) => {
      if (error?.code === "EMAIL_NOT_VERIFIED") {
        toast.info(i18n.t("auth.verifyEmail.title"), {
          description: i18n.t("auth.toasts.emailNotVerified"),
        });
        return;
      }
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.loginFailed")), {
        description: error.message,
      });
    },
  });

  // 2. REGISTER MUTATION
  const registerMutation = useMutation({
    mutationFn: (userData) => authApi.register(userData),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.otpSent"), {
        description: i18n.t("auth.toasts.registerSuccess"),
      });
    },
    onError: (error) => {
      // Field-level email conflict is rendered inline in RegisterForm
      if (error?.code === "EMAIL_ALREADY_EXISTS") return;
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.registerFailed")), {
        description: error.message,
      });
    },
  });

  // 3. FORGOT PASSWORD MUTATION
  const forgotPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.forgotPassword(payload),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.resetCodeSent"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.resetCodeFailed")));
    },
  });

  // 4. RESET PASSWORD MUTATION
  const resetPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.resetPassword(payload),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.resetSuccess"));
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      // Field-specific reset errors are rendered inline in ForgotPasswordForm
      const inlineResetCodes = new Set([
        "SAME_PASSWORD_ERROR",
        "OTP_INVALID",
        "OTP_EXPIRED",
        "OTP_MAX_ATTEMPTS_EXCEEDED",
        "USER_NOT_FOUND",
      ]);
      if (inlineResetCodes.has(error?.code)) return;
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.resetFailed")), {
        description: error.message,
      });
    },
  });

  // 4B. CHANGE PASSWORD MUTATION (Authenticated user; backend revokes all sessions)
  const changePasswordMutation = useMutation({
    mutationFn: (payload) => authApi.changePassword(payload),
    onSuccess: () => {
      socketClient.disconnectSocket();
      clearCsrfToken();
      clearAuth();
      chatStore.getState().resetChatState?.();
      queryClient.clear();
      sessionStorage.clear();
      toast.success(i18n.t("auth.changePassword.successTitle"), {
        description: i18n.t("auth.changePassword.successDesc"),
      });
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      // Field-specific password errors are rendered inline in ChangePasswordForm
      const inlineChangeCodes = new Set([
        "INVALID_CREDENTIALS",
        "INVALID_OLD_PASSWORD",
        "INVALID_PASSWORD_CONFIRMATION",
        "SAME_PASSWORD_ERROR",
      ]);
      if (inlineChangeCodes.has(error?.code)) return;
      toast.error(getAuthErrorTitle(error, i18n.t("auth.changePassword.failedTitle")), {
        description: error.message,
      });
    },
  });

  // 5. VERIFY EMAIL OTP MUTATION (Auto-logs into app immediately)
  const verifyEmailMutation = useMutation({
    mutationFn: (payload) => authApi.verifyOtp(payload),
    onSuccess: (data) => {
      if (data?.tokens?.accessToken && data?.user) {
        setAuth(data);
        clearPostAuthRedirect();
        toast.success(i18n.t("auth.toasts.verifySuccess"), {
          description: data.user?.username || data.user?.email,
        });
        navigate(postAuthDestination, { replace: true });
        return;
      }
      toast.success(i18n.t("auth.toasts.verifySuccess"));
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      // Field-specific OTP errors are rendered inline in VerifyEmailForm
      const inlineOtpCodes = new Set([
        "OTP_INVALID",
        "OTP_EXPIRED",
        "OTP_RESEND_COOLDOWN",
        "OTP_MAX_ATTEMPTS_EXCEEDED",
      ]);
      if (inlineOtpCodes.has(error?.code)) return;
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.verifyFailed")), {
        description: error.message,
      });
    },
  });

  // 6. RESEND OTP MUTATION
  const resendOtpMutation = useMutation({
    mutationFn: (payload) => authApi.sendOtp(payload),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.otpSent"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
    },
  });

  // 7. SECURE LOGOUT ACTION (Only clears local state if server confirms or session already expired)
  const logout = async () => {
    const completeLocalLogout = () => {
      socketClient.disconnectSocket();
      clearCsrfToken();
      clearAuth();
      chatStore.getState().resetChatState?.();
      queryClient.clear();
      sessionStorage.clear();
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
      toast.success(i18n.t("auth.toasts.logoutSuccess"));
    };

    try {
      await authApi.logout();
      completeLocalLogout();
    } catch (error) {
      if (error?.status === 401) {
        completeLocalLogout();
        return;
      }
      toast.error(getAuthErrorTitle(error, i18n.t("toast.titles.logoutFailed")), {
        description: error.message,
      });
    }
  };

  // 8. SCHEDULE ACCOUNT DELETION (30-DAY GRACE PERIOD)
  const deleteAccountMutation = useMutation({
    mutationFn: (payload) => authApi.deleteAccount(payload),
    onSuccess: () => {
      socketClient.disconnectSocket();
      clearCsrfToken();
      clearAuth();
      chatStore.getState().resetChatState?.();
      queryClient.clear();
      sessionStorage.clear();
      toast.success(i18n.t("auth.toasts.accountDeleted"), {
        description: i18n.t("auth.toasts.accountDeletedDesc"),
      });
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.accountDeleteFailed")), {
        description: error.message,
      });
    },
  });

  const sendStepUpOtpMutation = useMutation({
    mutationFn: () => authApi.sendStepUpOtp(),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.otpSent"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
    },
  });

  const verifyIdentityMutation = useMutation({
    mutationFn: (payload) => authApi.verifyIdentity(payload),
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("toast.titles.identityVerifyFailed")), {
        description: error.message,
      });
    },
  });

  // 9. TWO-FACTOR LOGIN CHALLENGE VERIFICATION
  const verifyTwoFactorMutation = useMutation({
    mutationFn: (payload) => authApi.verifyTwoFactor(payload),
    onSuccess: (data) => {
      setAuth(data);
      clearPostAuthRedirect();
      toast.success(i18n.t("auth.toasts.loginSuccess"), {
        description: data.user?.name || data.user?.username,
      });
      navigate(postAuthDestination, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.verifyFailed")), {
        description: error.message,
      });
    },
  });

  // 10. SOCIAL OAUTH MUTATIONS (GOOGLE & GITHUB)
  const loginWithGoogleMutation = useMutation({
    mutationFn: (payload) => authApi.loginWithGoogle(payload),
    onSuccess: (data) => {
      setAuth(data);
      clearPostAuthRedirect();
      toast.success(i18n.t("auth.toasts.loginSuccess"), {
        description: data.user?.name || data.user?.username,
      });
      navigate(postAuthDestination, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.loginFailed")), {
        description: error.message,
      });
    },
  });

  const loginWithGithubMutation = useMutation({
    mutationFn: (payload) => authApi.loginWithGithub(payload),
    onSuccess: (data) => {
      setAuth(data);
      clearPostAuthRedirect();
      toast.success(i18n.t("auth.toasts.loginSuccess"), {
        description: data.user?.name || data.user?.username,
      });
      navigate(postAuthDestination, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.loginFailed")), {
        description: error.message,
      });
    },
  });

  // 11. TWO-FACTOR SETTINGS MANAGEMENT (ENABLE / CONFIRM / DISABLE)
  const enableTwoFactorMutation = useMutation({
    mutationFn: () => authApi.enableTwoFactor(),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.otpSent"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
    },
  });

  const confirmEnableTwoFactorMutation = useMutation({
    mutationFn: (payload) => authApi.confirmEnableTwoFactor(payload),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.twoFactorEnabled"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.verifyFailed")), {
        description: error.message,
      });
    },
  });

  const disableTwoFactorMutation = useMutation({
    mutationFn: (payload) => authApi.disableTwoFactor(payload),
    onSuccess: () => {
      toast.success(i18n.t("auth.toasts.twoFactorDisabled"));
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("toast.titles.disable2faFailed")), {
        description: error.message,
      });
    },
  });

  return {
    user,
    isAuthenticated,
    isInitializing,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    isSendingRecovery: forgotPasswordMutation.isPending,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
    changePassword: changePasswordMutation.mutateAsync,
    isChangingPassword: changePasswordMutation.isPending,
    verifyEmail: verifyEmailMutation.mutateAsync,
    isVerifyingEmail: verifyEmailMutation.isPending,
    resendOtp: resendOtpMutation.mutateAsync,
    isResendingOtp: resendOtpMutation.isPending,
    logout,
    deleteAccount: deleteAccountMutation.mutateAsync,
    isDeletingAccount: deleteAccountMutation.isPending,
    sendStepUpOtp: sendStepUpOtpMutation.mutateAsync,
    isSendingStepUpOtp: sendStepUpOtpMutation.isPending,
    verifyIdentity: verifyIdentityMutation.mutateAsync,
    isVerifyingIdentity: verifyIdentityMutation.isPending,
    verifyTwoFactor: verifyTwoFactorMutation.mutateAsync,
    isVerifyingTwoFactor: verifyTwoFactorMutation.isPending,
    loginWithGoogle: loginWithGoogleMutation.mutateAsync,
    isLoggingInWithGoogle: loginWithGoogleMutation.isPending,
    loginWithGithub: loginWithGithubMutation.mutateAsync,
    isLoggingInWithGithub: loginWithGithubMutation.isPending,
    enableTwoFactor: enableTwoFactorMutation.mutateAsync,
    isEnablingTwoFactor: enableTwoFactorMutation.isPending,
    confirmEnableTwoFactor: confirmEnableTwoFactorMutation.mutateAsync,
    isConfirmingTwoFactor: confirmEnableTwoFactorMutation.isPending,
    disableTwoFactor: disableTwoFactorMutation.mutateAsync,
    isDisablingTwoFactor: disableTwoFactorMutation.isPending,
  };
}

export default useAuth;