import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";
import usePageMeta from "@/hooks/usePageMeta";

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState("request");
  usePageMeta({
    title: step === "reset" ? "Reset Password" : "Forgot Password",
  });

  return (
    <div className="w-full space-y-5">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {t("auth.forgotPassword.title")}
        </h1>
        <p className="max-w-sm mx-auto text-xs sm:text-sm text-[var(--text-muted)]">
          {step === "reset"
            ? t("auth.resetPassword.subtitle")
            : t("auth.forgotPassword.subtitle")}
        </p>
      </div>

      <ForgotPasswordForm onStepChange={setStep} />
    </div>
  );
}

export default ForgotPasswordPage;
