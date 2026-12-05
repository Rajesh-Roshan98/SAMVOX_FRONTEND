import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Server,
  Database,
  Info,
  CheckCircle2,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import usePageMeta from "@/hooks/usePageMeta";
import PublicPageHero, { HeroActionLink } from "@/components/public/PublicPageHero";
import PublicSection from "@/components/public/PublicSection";

function SecurityFlowDiagram({ t }) {
  const steps = [
    { key: "request", label: t("securityPage.diagram.step1") },
    { key: "csrf", label: t("securityPage.diagram.step2") },
    { key: "jwt", label: t("securityPage.diagram.step3") },
    { key: "session", label: t("securityPage.diagram.step4") },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-app)] p-5 sm:p-6 space-y-3 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {t("securityPage.diagram.title")}
      </div>
      <div className="space-y-2.5">
        {steps.map((step, index) => (
          <div
            key={step.key}
            className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <span className="w-6 h-6 rounded-full bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              {index + 1}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
              {step.label}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-[var(--text-muted)] pt-1">
        {t("securityPage.diagram.caption")}
      </p>
    </div>
  );
}

function SecurityPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: t("securityPage.meta.title"),
    description: t("securityPage.meta.description"),
    path: ROUTES.SECURITY,
  });

  const authItems = ["passwords", "lockout", "otp", "twoFactor"];
  const sessionItems = ["tokens", "rotation", "limits", "revocation"];
  const appItems = ["csrf", "origin", "rateLimit", "headers"];
  const dataItems = ["storage", "media", "exports", "deletion"];

  return (
    <div>
      <PublicPageHero
        breadcrumbs={[
          { label: t("publicCommon.home"), to: ROUTES.LANDING },
          { label: t("securityPage.breadcrumb") },
        ]}
        eyebrow={t("securityPage.hero.eyebrow")}
        eyebrowIcon={ShieldCheck}
        title={t("securityPage.hero.title")}
        subtitle={t("securityPage.hero.subtitle")}
        actions={
          <>
            <HeroActionLink to={ROUTES.HELP} variant="primary">
              {t("securityPage.hero.primaryAction")}
            </HeroActionLink>
            <HeroActionLink to={ROUTES.PRIVACY} variant="secondary">
              {t("securityPage.hero.secondaryAction")}
            </HeroActionLink>
          </>
        }
        visual={<SecurityFlowDiagram t={t} />}
      />

      {/* Security Philosophy */}
      <PublicSection surface="app" narrow>
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
            {t("securityPage.overview.eyebrow")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("securityPage.overview.title")}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t("securityPage.overview.description")}
          </p>
        </div>
      </PublicSection>

      {/* Account Authentication & Session Security */}
      <PublicSection surface="surface">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-full p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {t("securityPage.auth.title")}
              </h2>
            </div>
            <ul className="space-y-4">
              {authItems.map((key) => (
                <li key={key} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {t(`securityPage.auth.items.${key}.title`)}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {t(`securityPage.auth.items.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-full p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center">
                <KeyRound className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {t("securityPage.sessions.title")}
              </h2>
            </div>
            <ul className="space-y-4">
              {sessionItems.map((key) => (
                <li key={key} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {t(`securityPage.sessions.items.${key}.title`)}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {t(`securityPage.sessions.items.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PublicSection>

      {/* Application Security & Data Protection */}
      <PublicSection surface="app">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-full p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                <Server className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {t("securityPage.application.title")}
              </h2>
            </div>
            <ul className="space-y-4">
              {appItems.map((key) => (
                <li key={key} className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`securityPage.application.items.${key}.title`)}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {t(`securityPage.application.items.${key}.description`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-full p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center">
                <Database className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {t("securityPage.data.title")}
              </h2>
            </div>
            <ul className="space-y-4">
              {dataItems.map((key) => (
                <li key={key} className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`securityPage.data.items.${key}.title`)}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {t(`securityPage.data.items.${key}.description`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PublicSection>

      {/* Encryption Transparency Callout */}
      <PublicSection surface="surface" narrow>
        <div className="p-6 sm:p-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-app)] flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {t("securityPage.encryptionNote.title")}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {t("securityPage.encryptionNote.description")}
            </p>
          </div>
        </div>
      </PublicSection>
    </div>
  );
}

export default SecurityPage;
