import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Lock, KeyRound } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { evaluatePasswordStrength } from "../utils/authHelpers";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { formatCooldownTimer } from "@/utils/dateUtils";
import { APP_CONSTANTS } from "@/constants/appConstants";

export function RegisterForm() {
  const { register, isRegistering, verifyEmail, isVerifyingEmail, resendOtp, isResendingOtp } = useAuth();
  const [step, setStep] = useState(1); // 1 = Registration Form, 2 = Email OTP Verification
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  // 60-second cooldown timer effect
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResendOtp = async () => {
    if (cooldown > 0 || isResendingOtp) return;
    try {
      await resendOtp({ email: formData.email, purpose: "EMAIL_VERIFICATION" });
      setCooldown(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
    } catch {
      // Toast notification is already handled by useAuth
    }
  };

  const validate = () => {
    const errors = {};

    const nameResult = validators.validateName(formData.name);
    if (!nameResult.isValid) {
      errors.name = nameResult.error;
    }

    const emailResult = validators.validateEmail(formData.email);
    if (!emailResult.isValid) {
      errors.email = emailResult.error;
    }

    const passwordResult = validators.validatePassword(formData.password);
    if (!passwordResult.isValid) {
      errors.password = passwordResult.error;
    }

    if (formData.password !== formData.confirmPassword) {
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
    if (step === 1) {
      if (!validate()) return;
      try {
        await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });
        setStep(2); // Advance to OTP verification step
        setCooldown(APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60);
      } catch (err) {
        if (err?.message?.toLowerCase().includes("email")) {
          setFieldErrors((prev) => ({ ...prev, email: err.message }));
        } else if (err?.message?.toLowerCase().includes("name")) {
          setFieldErrors((prev) => ({ ...prev, name: err.message }));
        }
      }
    } else {
      const otpValidation = validators.validateOtp(otp);
      if (!otpValidation.isValid) {
        setFieldErrors({ otp: otpValidation.error });
        return;
      }
      try {
        await verifyEmail({
          email: formData.email.trim(),
          otp: otp.trim(),
          purpose: "EMAIL_VERIFICATION",
        });
      } catch (err) {
        setFieldErrors({ otp: err?.message || "Invalid or expired verification code." });
      }
    }
  };

  const strength = evaluatePasswordStrength(formData.password);

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {step === 1 ? (
        <>
          <Input
            label="Full Name"
            name="name"
            type="text"
            placeholder="Rajesh Roshan"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            error={fieldErrors.name}
            leftIcon={<User className="w-4 h-4" />}
            required
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="rajesh@example.com"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <PasswordInput
            label="Password"
            name="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          {formData.password && (
            <div className="flex items-center gap-1.5 px-0.5">
              <div className="flex-1 h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden flex gap-1">
                <div className={`h-full flex-1 transition-all ${strength.score >= 1 ? "bg-rose-500" : ""}`} />
                <div className={`h-full flex-1 transition-all ${strength.score >= 2 ? "bg-amber-500" : ""}`} />
                <div className={`h-full flex-1 transition-all ${strength.score >= 3 ? "bg-blue-500" : ""}`} />
                <div className={`h-full flex-1 transition-all ${strength.score >= 4 ? "bg-emerald-500" : ""}`} />
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">
                {strength.score <= 1 ? "Weak" : strength.score <= 3 ? "Medium" : "Strong"}
              </span>
            </div>
          )}

          <PasswordInput
            label="Confirm Password"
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
            isLoading={isRegistering}
            className="w-full mt-3"
          >
            Create Account
          </Button>

          <p className="text-center text-xs text-[var(--text-muted)] pt-2">
            Already have an account?{" "}
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </>
      ) : (
        <>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            We sent a 6-digit confirmation code to{" "}
            <strong className="text-[var(--text-primary)]">{formData.email}</strong>. Enter it below to activate your account.
          </p>

          <Input
            label="6-Digit Verification Code"
            name="otp"
            type="text"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value);
              if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: "" }));
            }}
            error={fieldErrors.otp}
            leftIcon={<KeyRound className="w-4 h-4" />}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isVerifyingEmail}
            disabled={isVerifyingEmail || otp.trim().length !== 6}
            className="w-full mt-3"
          >
            Verify Email
          </Button>

          <div className="flex justify-between items-center pt-2 text-xs">
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              Back to sign in
            </Link>
            <button
              type="button"
              disabled={cooldown > 0 || isResendingOtp}
              onClick={handleResendOtp}
              className="font-medium text-[var(--brand-primary)] hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-opacity"
            >
              {cooldown > 0 ? `Resend in ${formatCooldownTimer(cooldown)}` : "Resend Code"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

export default RegisterForm;