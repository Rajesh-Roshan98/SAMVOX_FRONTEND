import { useTranslation } from "react-i18next";
import { VerifyEmailForm } from "@/features/auth/components/VerifyEmailForm";
import usePageMeta from "@/hooks/usePageMeta";

export function VerifyEmailPage() {
  const { t } = useTranslation();
  usePageMeta({ title: "Verify Email" });

  return (
    <div className="space-y-5">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {t("auth.verifyEmail.title")}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          {t("auth.verifyEmail.pageSubtitle")}
        </p>
      </div>

      <VerifyEmailForm />
    </div>
  );
}

export default VerifyEmailPage;
