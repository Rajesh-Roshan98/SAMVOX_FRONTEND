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
import { clearCsrfToken } from "@/services/api/apiClient";
import { socketClient } from "@/services/socket/socketClient";
import { ROUTES } from "@/constants/routes";

function getAuthErrorTitle(error, defaultTitle) {
  if (error?.code === "SERVICE_UNREACHABLE") return "Service Unavailable";
  if (error?.code === "CLIENT_OFFLINE") return "Connection Lost";
  if (error?.code === "REQUEST_TIMEOUT") return "Request Timed Out";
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
    if (storedRedirect && storedRedirect.startsWith("/")) {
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
    onSuccess: (data) => {
      if (data?.requiresTwoFactor) {
        toast.info(i18n.t("auth.toasts.otpSent"), {
          description: data?.message,
        });
        return;
      }
      // Backend returns ApiResponse: { user, tokens: { accessToken }, session }
      setAuth(data);
      clearPostAuthRedirect();
      toast.success(i18n.t("auth.toasts.loginSuccess"), {
        description: data.user?.name || data.user?.username,
      });
      navigate(postAuthDestination, { replace: true });
    },
    onError: (error) => {
      if (error?.code === "EMAIL_NOT_VERIFIED") {
        toast.info(i18n.t("auth.verifyEmail.title"), {
          description: i18n.t("auth.toasts.registerSuccess"),
        });
        return;
      }
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.loginFailed")), {
        description: error.message || i18n.t("errors.INVALID_CREDENTIALS"),
      });
    },
  });

  // 2. REGISTER MUTATION
  const registerMutation = useMutation({
    mutationFn: (userData) => authApi.register(userData),
    onSuccess: (data) => {
      toast.success(i18n.t("auth.toasts.otpSent"), {
        description: data?.message || i18n.t("auth.toasts.registerSuccess"),
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.registerFailed")), {
        description: error.message,
      });
    },
  });

  // 3. FORGOT PASSWORD MUTATION
  const forgotPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.forgotPassword(payload),
    onSuccess: (data) => {
      toast.success(i18n.t("auth.toasts.otpSent"), {
        description: data?.message,
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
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
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.resetFailed")), {
        description: error.message,
      });
    },
  });

  // 4B. CHANGE PASSWORD MUTATION (Authenticated user; backend revokes all sessions)
  const changePasswordMutation = useMutation({
    mutationFn: (payload) => authApi.changePassword(payload),
    onSuccess: (data) => {
      clearAuth();
      clearCsrfToken();
      socketClient.disconnect();
      queryClient.clear();
      toast.success(i18n.t("auth.changePassword.successTitle"), {
        description: data?.message || i18n.t("auth.changePassword.successDesc"),
      });
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.changePassword.failedTitle")), {
        description: error.message,
      });
    },
  });

  // 5. VERIFY EMAIL OTP MUTATION (Auto-logs into workspace immediately)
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
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.verifyFailed")), {
        description: error.message,
      });
    },
  });

  // 6. RESEND OTP MUTATION
  const resendOtpMutation = useMutation({
    mutationFn: (payload) => authApi.sendOtp(payload),
    onSuccess: (data) => {
      toast.success(i18n.t("auth.toasts.otpSent"), {
        description: data?.message,
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
    },
  });

  // 7. SECURE LOGOUT ACTION
  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed with client-side teardown even if network dispatch fails
    } finally {
      socketClient.disconnectSocket();
      clearCsrfToken();
      clearAuth();
      queryClient.clear();
      sessionStorage.clear();
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
      toast.info(i18n.t("auth.toasts.logoutSuccess"));
    }
  };

  // 8. SCHEDULE ACCOUNT DELETION (30-DAY GRACE PERIOD)
  const deleteAccountMutation = useMutation({
    mutationFn: (payload) => authApi.deleteAccount(payload),
    onSuccess: (data) => {
      socketClient.disconnectSocket();
      clearCsrfToken();
      clearAuth();
      queryClient.clear();
      sessionStorage.clear();
      toast.success(i18n.t("auth.toasts.accountDeleted"), {
        description:
          data?.message ||
          i18n.t("auth.toasts.accountDeletedDesc"),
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
    onSuccess: (data) => {
      toast.success(i18n.t("auth.toasts.otpSent"), { description: data?.message });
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
      toast.error(getAuthErrorTitle(error, "Identity Verification Failed"), {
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
    onSuccess: (data) => {
      toast.success(i18n.t("auth.toasts.otpSent"), { description: data?.message });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.otpFailed")), {
        description: error.message,
      });
    },
  });

  const confirmEnableTwoFactorMutation = useMutation({
    mutationFn: (payload) => authApi.confirmEnableTwoFactor(payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Two-factor authentication enabled");
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, i18n.t("auth.toasts.verifyFailed")), {
        description: error.message,
      });
    },
  });

  const disableTwoFactorMutation = useMutation({
    mutationFn: (payload) => authApi.disableTwoFactor(payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Two-factor authentication disabled");
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Failed to Disable 2FA"), {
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