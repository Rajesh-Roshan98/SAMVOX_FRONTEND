import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { formatCooldownTimer } from "@/utils/dateUtils";
import { APP_CONSTANTS } from "@/constants/appConstants";
import successCheckSvg from "@/assets/animations/success-check.svg";

export const PENDING_VERIFY_EMAIL_KEY = "samvox_pending_verify_email";
export const PENDING_VERIFY_COOLDOWN_KEY = "samvox_pending_verify_cooldown_until";

function getInitialRemainingSeconds() {
  const rawExpiry = sessionStorage.getItem(PENDING_VERIFY_COOLDOWN_KEY);
  if (!rawExpiry) return 0;
  const remaining = Math.ceil((Number(rawExpiry) - Date.now()) / 1000);
  if (remaining <= 0) {
    sessionStorage.removeItem(PENDING_VERIFY_COOLDOWN_KEY);
    return 0;
  }
  return remaining;
}

export function VerifyEmailForm() {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { verifyEmail, isVerifyingEmail, resendOtp, isResendingOtp } = useAuth();

  const initialEmail =
    searchParams.get("email") ||
    location.state?.email ||
    sessionStorage.getItem(PENDING_VERIFY_EMAIL_KEY) ||
    "";

  const [email, setEmail] = useState(initialEmail);
  const [isEditingEmail, setIsEditingEmail] = useState(!initialEmail);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(getInitialRemainingSeconds);
  const [isOtpLocked, setIsOtpLocked] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const inputRefs = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          sessionStorage.removeItem(PENDING_VERIFY_COOLDOWN_KEY);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Support pasting full 6-digit OTP into any box
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((char, i) => {
        next[i] = char;
      });
      setDigits(next);
      if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: "" }));
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: "" }));

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isResendingOtp) return;

    const cleanEmail = email.trim();
    const emailCheck = validators.validateEmail(cleanEmail);
    if (!emailCheck.isValid) {
      setFieldErrors((prev) => ({ ...prev, email: emailCheck.error }));
      setIsEditingEmail(true);
      return;
    }

    try {
      await resendOtp({ email: cleanEmail, purpose: "EMAIL_VERIFICATION" });
      sessionStorage.setItem(PENDING_VERIFY_EMAIL_KEY, cleanEmail);

      const cooldownSeconds =
        APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60;
      sessionStorage.setItem(
        PENDING_VERIFY_COOLDOWN_KEY,
        String(Date.now() + cooldownSeconds * 1000)
      );

      setCooldown(cooldownSeconds);
      setIsOtpLocked(false);
      setDigits(["", "", "", "", "", ""]);
      setFieldErrors({});
      inputRefs.current[0]?.focus();
    } catch {
      // Toast handled by useAuth
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isOtpLocked) return;

    const cleanEmail = email.trim();
    const emailCheck = validators.validateEmail(cleanEmail);
    if (!emailCheck.isValid) {
      setFieldErrors({ email: emailCheck.error });
      setIsEditingEmail(true);
      return;
    }

    const otpCode = digits.join("");
    const otpValidation = validators.validateOtp(otpCode);
    if (!otpValidation.isValid) {
      setFieldErrors({ otp: otpValidation.error });
      return;
    }

    try {
      await verifyEmail({
        email: cleanEmail,
        otp: otpCode,
        purpose: "EMAIL_VERIFICATION",
      });
      sessionStorage.removeItem(PENDING_VERIFY_EMAIL_KEY);
      sessionStorage.removeItem(PENDING_VERIFY_COOLDOWN_KEY);
      setIsVerified(true);
    } catch (err) {
      const errorCode = err?.code;
      if (errorCode === "OTP_EXPIRED") {
        setDigits(["", "", "", "", "", ""]);
        setFieldErrors({
          otp: "Verification code expired. Please request a new code below.",
        });
      } else if (
        errorCode === "OTP_RESEND_COOLDOWN" ||
        errorCode === "OTP_MAX_ATTEMPTS_EXCEEDED"
      ) {
        setIsOtpLocked(true);
        setFieldErrors({
          otp: "Maximum attempts reached. Please click Resend Code for a new OTP.",
        });
      } else {
        setFieldErrors({
          otp: err?.message || "Invalid or expired verification code.",
        });
      }
    }
  };

  const otpValue = digits.join("");

  if (isVerified) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
        <img src={successCheckSvg} alt="" aria-hidden="true" className="h-14 w-14" />
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Email Verified
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Redirecting you to SAMVOX...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {isEditingEmail ? (
        <Input
          label={t("auth.register.emailLabel")}
          name="email"
          type="email"
          placeholder={t("auth.register.emailPlaceholder")}
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />
      ) : (
        <div className="p-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 flex items-center justify-between gap-2">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed truncate">
            Code sent to{" "}
            <strong className="text-[var(--text-primary)]">{email}</strong>
          </p>
          <button
            type="button"
            onClick={() => setIsEditingEmail(true)}
            className="text-[11px] font-semibold text-[var(--brand-primary)] hover:underline shrink-0"
          >
            Change
          </button>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[var(--text-primary)]">
          {t("auth.verifyEmail.otpLabel")}
        </label>
        <div className="grid grid-cols-6 gap-2">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={6}
              value={digit}
              disabled={isVerifyingEmail || isOtpLocked}
              aria-label={`Verification digit ${index + 1}`}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleDigitKeyDown(index, e)}
              className="h-11 w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-center text-base font-bold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] disabled:opacity-50 transition-all"
            />
          ))}
        </div>
        {fieldErrors.otp && (
          <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.otp}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isVerifyingEmail}
        disabled={isVerifyingEmail || isOtpLocked || otpValue.length !== 6}
        className="w-full"
      >
        {t("auth.verifyEmail.submit")}
      </Button>

      <div className="flex items-center justify-between pt-2 text-xs border-t border-[var(--border-subtle)]">
        <Link
          to={ROUTES.AUTH.REGISTER}
          className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t("auth.verifyEmail.backToLogin")}
        </Link>

        <button
          type="button"
          disabled={cooldown > 0 || isResendingOtp}
          onClick={handleResendOtp}
          className="font-semibold text-[var(--brand-primary)] hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-opacity"
        >
          {cooldown > 0
            ? t("auth.verifyEmail.resendIn", { time: formatCooldownTimer(cooldown) })
            : isResendingOtp
            ? t("auth.forgotPassword.submitting")
            : t("auth.verifyEmail.resend")}
        </button>
      </div>
    </form>
  );
}

export default VerifyEmailForm;