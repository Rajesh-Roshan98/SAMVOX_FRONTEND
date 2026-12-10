import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";
import { ChangePasswordForm } from "@/features/auth/components/ChangePasswordForm";

export function ChangePasswordPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-md mx-auto py-10 px-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="text-center space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center mx-auto mb-2">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("auth.changePassword.title")}
          </h1>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {t("auth.changePassword.subtitle")}
          </p>
        </div>

        <ChangePasswordForm />
      </div>
    </div>
  );
}

export default ChangePasswordPage;
