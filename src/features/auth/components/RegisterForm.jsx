import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Mail, Lock } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { evaluatePasswordStrength } from "../utils/authHelpers";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { APP_CONSTANTS } from "@/constants/appConstants";
import {
  PENDING_VERIFY_EMAIL_KEY,
  PENDING_VERIFY_COOLDOWN_KEY,
} from "./VerifyEmailForm";

export function RegisterForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, isRegistering } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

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
      errors.confirmPassword = t("validation.passwordsMismatch");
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

    const cleanEmail = formData.email.trim();

    try {
      await register({
        name: formData.name.trim(),
        email: cleanEmail,
        password: formData.password,
      });

      const cooldownSeconds =
        APP_CONSTANTS.AUTH?.RESEND_OTP_COOLDOWN_SECONDS || 60;
      sessionStorage.setItem(PENDING_VERIFY_EMAIL_KEY, cleanEmail);
      sessionStorage.setItem(
        PENDING_VERIFY_COOLDOWN_KEY,
        String(Date.now() + cooldownSeconds * 1000)
      );

      navigate(
        `${ROUTES.AUTH.VERIFY_EMAIL}?email=${encodeURIComponent(cleanEmail)}`,
        { state: { email: cleanEmail } }
      );
    } catch (err) {
      const lowerMsg = err?.message?.toLowerCase() || "";
      if (
        err?.code === "EMAIL_ALREADY_EXISTS" ||
        lowerMsg.includes("email")
      ) {
        setFieldErrors((prev) => ({ ...prev, email: err.message }));
      } else if (lowerMsg.includes("name") && !lowerMsg.includes("username")) {
        setFieldErrors((prev) => ({ ...prev, name: err.message }));
      }
    }
  };

  const strength = evaluatePasswordStrength(formData.password);

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      <Input
        label={t("auth.register.nameLabel")}
        name="name"
        type="text"
        placeholder={t("auth.register.namePlaceholder")}
        autoComplete="name"
        value={formData.name}
        onChange={handleChange}
        error={fieldErrors.name}
        leftIcon={<User className="w-4 h-4" />}
        required
      />

      <Input
        label={t("auth.register.emailLabel")}
        name="email"
        type="email"
        placeholder={t("auth.register.emailPlaceholder")}
        autoComplete="email"
        value={formData.email}
        onChange={handleChange}
        error={fieldErrors.email}
        leftIcon={<Mail className="w-4 h-4" />}
        required
      />

      <PasswordInput
        label={t("auth.register.passwordLabel")}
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
        label={t("auth.register.confirmPasswordLabel")}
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
        {t("auth.register.submit")}
      </Button>

      <p className="text-center text-xs text-[var(--text-muted)] pt-2">
        {t("auth.register.hasAccount")}{" "}
        <Link
          to={ROUTES.AUTH.LOGIN}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          {t("auth.register.signIn")}
        </Link>
      </p>
    </form>
  );
}

export default RegisterForm;