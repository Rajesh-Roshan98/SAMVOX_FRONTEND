import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, KeyRound, Lock, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { formatCooldownTimer } from "@/utils/dateUtils";
import { APP_CONSTANTS } from "@/constants/appConstants";

export function ForgotPasswordForm({ onStepChange }) {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const initialStep = initialEmail ? "reset" : "request";

  const {
    forgotPassword,
    isSendingRecovery,
    resetPassword,
    isResettingPassword,
  } = useAuth();

  const [step, setStep] = useState(initialStep);

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);
  const [cooldown, setCooldown] = useState(
    initialStep === "reset"
      ? APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60
      : 0
  );
  const [formData, setFormData] = useState({
    email: initialEmail,
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    const emailValidation = validators.validateEmail(formData.email);
    if (!emailValidation.isValid) {
      setFieldErrors({ email: emailValidation.error });
      return;
    }

    try {
      await forgotPassword({ email: formData.email.trim() });
      setFieldErrors({});
      setCooldown(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
      setStep("reset");
    } catch {
      // Operation/network failure toast is handled by useAuth forgotPasswordMutation
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isSendingRecovery || !formData.email.trim()) return;
    try {
      await forgotPassword({ email: formData.email.trim() });
      setCooldown(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
    } catch {
      // Toast notification handled by useAuth
    }
  };

  const validateReset = () => {
    const errors = {};
    const emailResult = validators.validateEmail(formData.email);
    if (!emailResult.isValid) {
      errors.email = emailResult.error;
    }

    const otpResult = validators.validateOtp(formData.otp);
    if (!otpResult.isValid) {
      errors.otp = otpResult.error;
    }

    const passResult = validators.validatePassword(formData.newPassword);
    if (!passResult.isValid) {
      errors.newPassword = passResult.error;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = t("validation.passwordsMismatch");
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!validateReset()) return;

    try {
      await resetPassword({
        email: formData.email.trim(),
        otp: formData.otp.trim(),
        newPassword: formData.newPassword,
      });
    } catch (err) {
      if (err?.code === "SAME_PASSWORD_ERROR") {
        setFieldErrors((prev) => ({ ...prev, newPassword: err.message }));
      } else if (
        ["OTP_INVALID", "OTP_EXPIRED", "OTP_MAX_ATTEMPTS_EXCEEDED"].includes(err?.code)
      ) {
        setFieldErrors((prev) => ({ ...prev, otp: err.message }));
      } else if (err?.code === "USER_NOT_FOUND") {
        setFieldErrors((prev) => ({ ...prev, email: err.message }));
      }
    }
  };

  if (step === "request") {
    return (
      <form onSubmit={handleRequestSubmit} className="space-y-4" noValidate>
        <Input
          label={t("auth.forgotPassword.emailLabel")}
          name="email"
          type="email"
          placeholder={t("auth.forgotPassword.emailPlaceholder")}
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={fieldErrors.email}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSendingRecovery}
          disabled={isSendingRecovery || !formData.email.trim()}
          className="w-full mt-2"
        >
          {t("auth.forgotPassword.submit")}
        </Button>

        <div className="flex justify-center pt-2">
          <Link
            to={ROUTES.AUTH.LOGIN}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t("auth.forgotPassword.backToLogin")}</span>
          </Link>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleResetSubmit} className="space-y-3.5" noValidate>
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
        <span className="truncate font-medium text-[var(--text-primary)]">
          {formData.email}
        </span>
        <button
          type="button"
          onClick={() => {
            setStep("request");
            setFieldErrors({});
          }}
          className="shrink-0 font-medium text-[var(--brand-primary)] hover:underline"
        >
          {t("common.edit", "Edit")}
        </button>
      </div>

      <Input
        label={t("auth.resetPassword.otpLabel")}
        name="otp"
        type="text"
        inputMode="numeric"
        maxLength={6}
        placeholder="123456"
        value={formData.otp}
        onChange={handleChange}
        error={fieldErrors.otp}
        leftIcon={<KeyRound className="w-4 h-4" />}
        className="tracking-widest font-mono"
        required
      />

      <div className="space-y-3">
        <PasswordInput
          label={t("auth.resetPassword.newPasswordLabel")}
          name="newPassword"
          placeholder="••••••••"
          autoComplete="new-password"
          value={formData.newPassword}
          onChange={handleChange}
          error={fieldErrors.newPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />

        <PasswordInput
          label={t("auth.resetPassword.confirmPasswordLabel")}
          name="confirmPassword"
          placeholder="••••••••"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />
      </div>

      <div
        role="note"
        className="space-y-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-muted)]"
      >
        <div className="flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>{t("auth.resetPassword.e2eeNotice")}</span>
        </div>
        <button
          type="button"
          onClick={() => setShowRecoveryCode((prev) => !prev)}
          className="font-medium text-[var(--brand-primary)] hover:underline"
        >
          {showRecoveryCode
            ? t("auth.resetPassword.hideRecoveryCode")
            : t("auth.resetPassword.haveRecoveryCode")}
        </button>
        {showRecoveryCode && (
          <Input
            label={t("auth.resetPassword.recoveryCodeLabel")}
            name="recoveryCode"
            type="text"
            placeholder="SAMVOX-XXXX-XXXX-XXXX-XXXX"
            value={recoveryCode}
            onChange={(e) => setRecoveryCode(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
          />
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isResettingPassword}
        disabled={
          isResettingPassword ||
          formData.otp.trim().length !== 6 ||
          !formData.newPassword ||
          !formData.confirmPassword
        }
        className="w-full mt-2 disabled:cursor-not-allowed"
      >
        {t("auth.resetPassword.submit")}
      </Button>

      <div className="flex justify-between items-center pt-2 text-xs">
        <Link
          to={ROUTES.AUTH.LOGIN}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("auth.resetPassword.backToLogin")}</span>
        </Link>
        <button
          type="button"
          disabled={cooldown > 0 || isSendingRecovery || !formData.email.trim()}
          onClick={handleResendOtp}
          className="font-medium text-[var(--brand-primary)] hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-opacity"
        >
          {cooldown > 0
            ? t("auth.verifyEmail.resendIn", { time: formatCooldownTimer(cooldown) })
            : t("auth.verifyEmail.resend")}
        </button>
      </div>
    </form>
  );
}

export default ForgotPasswordForm;
