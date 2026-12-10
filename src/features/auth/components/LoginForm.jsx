import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Lock, ShieldCheck } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { PENDING_VERIFY_EMAIL_KEY } from "./VerifyEmailForm";

export function LoginForm({ initialTwoFactorChallenge = null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const from = location.state?.from;
    if (from?.pathname) {
      sessionStorage.setItem(
        "samvox_post_auth_redirect",
        `${from.pathname}${from.search || ""}`
      );
    }
  }, [location.state]);
  const {
    login,
    isLoggingIn,
    verifyTwoFactor,
    isVerifyingTwoFactor,
  } = useAuth();
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [twoFactorChallenge, setTwoFactorChallenge] = useState(initialTwoFactorChallenge);
  const [twoFactorOtp, setTwoFactorOtp] = useState("");

  const validate = () => {
    const errors = {};
    if (!formData.identifier.trim()) {
      errors.identifier = t("validation.usernameRequired");
    }
    if (!formData.password) {
      errors.password = t("validation.passwordRequired");
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError("");
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleGoToVerifyEmail = () => {
    const trimmedIdentifier = formData.identifier.trim();
    const isEmail = trimmedIdentifier.includes("@");
    if (isEmail) {
      sessionStorage.setItem(PENDING_VERIFY_EMAIL_KEY, trimmedIdentifier);
    }
    navigate(
      isEmail
        ? `${ROUTES.AUTH.VERIFY_EMAIL}?email=${encodeURIComponent(trimmedIdentifier)}`
        : ROUTES.AUTH.VERIFY_EMAIL,
      isEmail ? { state: { email: trimmedIdentifier } } : undefined
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    try {
      const res = await login(formData);
      if (res?.requiresTwoFactor && res?.mfaToken) {
        setTwoFactorChallenge({
          mfaToken: res.mfaToken,
          email: res.email || formData.identifier,
        });
      }
    } catch (err) {
      if (err?.code === "EMAIL_NOT_VERIFIED") {
        handleGoToVerifyEmail();
      } else if (err?.code === "INVALID_CREDENTIALS" || err?.code === "ACCOUNT_LOCKED") {
        setFieldErrors({ identifier: err.message });
      } else {
        setFormError(err?.message || t("auth.login.genericError", "Unable to sign in. Please try again."));
      }
    }
  };

  const handleVerifyTwoFactor = async (e) => {
    e.preventDefault();
    if (!twoFactorChallenge?.mfaToken || twoFactorOtp.trim().length < 6) return;
    try {
      await verifyTwoFactor({
        mfaToken: twoFactorChallenge.mfaToken,
        otp: twoFactorOtp.trim(),
      });
    } catch {
      // Error toast is handled by useAuth mutation onError
    }
  };

  if (twoFactorChallenge) {
    return (
      <form onSubmit={handleVerifyTwoFactor} className="space-y-4" noValidate>
        <div className="p-3 rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 text-xs text-[var(--text-primary)] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>{t("auth.twoFactor.title")}</span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {t("auth.twoFactor.subtitle", { email: twoFactorChallenge.email })}
          </p>
        </div>

        <Input
          label={t("auth.twoFactor.codeLabel")}
          name="twoFactorOtp"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder={t("auth.twoFactor.codePlaceholder")}
          value={twoFactorOtp}
          onChange={(e) => setTwoFactorOtp(e.target.value.replace(/\D/g, ""))}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={twoFactorOtp.length < 6}
          isLoading={isVerifyingTwoFactor}
          className="w-full"
        >
          {t("auth.twoFactor.submit")}
        </Button>

        <button
          type="button"
          onClick={() => {
            setTwoFactorChallenge(null);
            setTwoFactorOtp("");
          }}
          className="w-full text-center text-xs text-[var(--brand-primary)] hover:underline"
        >
          {t("auth.twoFactor.backToLogin")}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {formError && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-500 font-medium"
        >
          {formError}
        </div>
      )}

      <Input
        label={t("auth.login.identifierLabel")}
        name="identifier"
        type="text"
        placeholder={t("auth.login.identifierPlaceholder")}
        autoComplete="username"
        value={formData.identifier}
        onChange={handleChange}
        error={fieldErrors.identifier}
        leftIcon={<User className="w-4 h-4" />}
        required
      />

      <div className="space-y-1.5">
        <PasswordInput
          label={t("auth.login.passwordLabel")}
          name="password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          error={fieldErrors.password}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />
        <div className="flex justify-end">
          <Link
            to={ROUTES.AUTH.FORGOT_PASSWORD}
            className="text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
          >
            {t("auth.login.forgotPassword")}
          </Link>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isLoggingIn}
        className="w-full mt-2"
      >
        {t("auth.login.submit")}
      </Button>
    </form>
  );
}

export default LoginForm;