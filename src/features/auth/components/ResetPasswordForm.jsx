import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { KeyRound, Lock, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { formatCooldownTimer } from "@/utils/dateUtils";
import { APP_CONSTANTS } from "@/constants/appConstants";

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const { resetPassword, isResettingPassword, forgotPassword, isSendingRecovery } = useAuth();
  const [cooldown, setCooldown] = useState(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
  const [formData, setFormData] = useState({
    email: initialEmail,
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResendOtp = async () => {
    if (cooldown > 0 || isSendingRecovery || !formData.email.trim()) return;
    try {
      await forgotPassword({ email: formData.email.trim() });
      setCooldown(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
    } catch {
      // Toast notification handled by useAuth
    }
  };

  const validate = () => {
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
      errors.confirmPassword = "Passwords do not match";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await resetPassword({
        email: formData.email.trim(),
        otp: formData.otp.trim(),
        newPassword: formData.newPassword,
      });
    } catch (err) {
      if (err?.code === "AUTH_023") {
        setFieldErrors((prev) => ({ ...prev, newPassword: err.message }));
      } else if (["AUTH_009", "AUTH_010", "AUTH_012"].includes(err?.code)) {
        setFieldErrors((prev) => ({ ...prev, otp: err.message }));
      } else if (err?.code === "USER_001") {
        setFieldErrors((prev) => ({ ...prev, email: err.message }));
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      <Input
        label="Account Email"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={fieldErrors.email}
        required
      />

      <Input
        label="6-Digit Recovery Code"
        name="otp"
        type="text"
        maxLength={6}
        placeholder="123456"
        value={formData.otp}
        onChange={handleChange}
        error={fieldErrors.otp}
        leftIcon={<KeyRound className="w-4 h-4" />}
        required
      />

      <PasswordInput
        label="New Password"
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
        label="Confirm New Password"
        name="confirmPassword"
        placeholder="••••••••"
        autoComplete="new-password"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={fieldErrors.confirmPassword}
        required
      />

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
        className="w-full mt-2"
      >
        Update Credentials
      </Button>

      <div className="flex justify-between items-center pt-2 text-xs">
        <Link
          to={ROUTES.AUTH.LOGIN}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to sign in</span>
        </Link>
        <button
          type="button"
          disabled={cooldown > 0 || isSendingRecovery || !formData.email.trim()}
          onClick={handleResendOtp}
          className="font-medium text-[var(--brand-primary)] hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-opacity"
        >
          {cooldown > 0 ? `Resend in ${formatCooldownTimer(cooldown)}` : "Resend Code"}
        </button>
      </div>
    </form>
  );
}

export default ResetPasswordForm;