import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";

export function ForgotPasswordForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { forgotPassword, isSendingRecovery } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailValidation = validators.validateEmail(email);
    if (!emailValidation.isValid) {
      setError(emailValidation.error);
      return;
    }

    try {
      await forgotPassword({ email: email.trim() });
      navigate(`${ROUTES.AUTH.RESET_PASSWORD}?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err?.message || "Could not dispatch recovery code.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        {t("auth.forgotPassword.subtitle")}
      </p>

      <Input
        label={t("auth.forgotPassword.emailLabel")}
        name="email"
        type="email"
        placeholder={t("auth.forgotPassword.emailPlaceholder")}
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError("");
        }}
        error={error}
        leftIcon={<Mail className="w-4 h-4" />}
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isSendingRecovery}
        disabled={isSendingRecovery || !email.trim()}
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

export default ForgotPasswordForm;