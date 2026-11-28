/**
 * Master Authentication Facade Hook
 * Combines TanStack Query mutations with in-memory authStore and user notifications.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "../api/authApi";
import { authStore } from "../store/authStore";
import { ROUTES } from "@/constants/routes";

function getAuthErrorTitle(error, defaultTitle) {
  if (error?.code === "SERVICE_UNREACHABLE") return "Service Unavailable";
  if (error?.code === "CLIENT_OFFLINE") return "Connection Lost";
  if (error?.code === "REQUEST_TIMEOUT") return "Request Timed Out";
  return defaultTitle;
}

export function useAuth() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const user = authStore((state) => state.user);
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const isInitializing = authStore((state) => state.isInitializing);
  const setAuth = authStore((state) => state.setAuth);
  const clearAuth = authStore((state) => state.logout);

  // 1. LOGIN MUTATION
  const loginMutation = useMutation({
    mutationFn: (credentials) => authApi.login(credentials),
    onSuccess: (data) => {
      // Backend returns ApiResponse: { user, tokens: { accessToken }, session }
      setAuth(data);
      toast.success("Welcome back!", {
        description: `Signed in as ${data.user?.username || data.user?.email}`,
      });
      navigate(ROUTES.CHAT.BASE, { replace: true });
    },
    onError: (error) => {
      if (error?.code === "EMAIL_NOT_VERIFIED") {
        toast.info("Email verification required", {
          description: "Please enter the 6-digit code sent to your email to activate your account.",
        });
        return;
      }
      toast.error(getAuthErrorTitle(error, "Authentication failed"), {
        description: error.message || "Invalid credentials provided.",
      });
    },
  });

  // 2. REGISTER MUTATION
  const registerMutation = useMutation({
    mutationFn: (userData) => authApi.register(userData),
    onSuccess: (data) => {
      toast.success("Verification code sent!", {
        description: data?.message || "Enter the 6-digit code sent to your email to verify your account.",
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Registration failed"), {
        description: error.message || "Could not complete account registration.",
      });
    },
  });

  // 3. FORGOT PASSWORD MUTATION
  const forgotPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.forgotPassword(payload),
    onSuccess: (data) => {
      toast.success("Recovery code dispatched", {
        description: data?.message || "Check your email for the verification code.",
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Password recovery failed"), {
        description: error.message || "Could not dispatch recovery code.",
      });
    },
  });

  // 4. RESET PASSWORD MUTATION
  const resetPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.resetPassword(payload),
    onSuccess: () => {
      toast.success("Password reset complete", {
        description: "Your credentials have been updated. Please sign in.",
      });
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Reset failed"), {
        description: error.message || "Unable to reset password. Check your OTP.",
      });
    },
  });

  // 5. VERIFY EMAIL OTP MUTATION
  const verifyEmailMutation = useMutation({
    mutationFn: (payload) => authApi.verifyOtp(payload),
    onSuccess: () => {
      toast.success("Email verified successfully!", {
        description: "Your identity has been confirmed. You may now sign in.",
      });
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Verification failed"), {
        description: error.message || "Invalid or expired verification code.",
      });
    },
  });

  // 6. RESEND OTP MUTATION
  const resendOtpMutation = useMutation({
    mutationFn: (payload) => authApi.sendOtp(payload),
    onSuccess: (data) => {
      toast.success("New code sent", {
        description: data?.message || "Check your email for the new code.",
      });
    },
    onError: (error) => {
      toast.error(getAuthErrorTitle(error, "Could not resend code"), {
        description: error.message || "Please wait before requesting another code.",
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
      clearAuth();
      queryClient.clear();
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
      toast.info("Signed out of SAMVOX");
    }
  };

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
    verifyEmail: verifyEmailMutation.mutateAsync,
    isVerifyingEmail: verifyEmailMutation.isPending,
    resendOtp: resendOtpMutation.mutateAsync,
    isResendingOtp: resendOtpMutation.isPending,
    logout,
  };
}

export default useAuth;