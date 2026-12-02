import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Lock } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { PENDING_VERIFY_EMAIL_KEY } from "./VerifyEmailForm";

export function LoginForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, isLoggingIn } = useAuth();
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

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
    if (!validate()) return;

    try {
      await login(formData);
    } catch (err) {
      if (err?.code === "EMAIL_NOT_VERIFIED") {
        handleGoToVerifyEmail();
      } else if (err?.code === "INVALID_CREDENTIALS" || err?.code === "ACCOUNT_LOCKED") {
        setFieldErrors({ identifier: err.message });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

      <p className="text-center text-xs text-[var(--text-muted)] pt-2">
        {t("auth.login.noAccount")}{" "}
        <Link
          to={ROUTES.AUTH.REGISTER}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          {t("auth.login.createAccount")}
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;