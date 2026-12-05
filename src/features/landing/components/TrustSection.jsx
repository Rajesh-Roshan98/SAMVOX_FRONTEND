import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ShieldCheck, Sliders, FileText, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import Reveal from "@/features/landing/components/Reveal";

const TRUST_CATEGORIES = [
  { key: "security", number: "01", icon: ShieldCheck },
  { key: "privacy", number: "02", icon: Sliders },
  { key: "transparency", number: "03", icon: FileText },
];

/**
 * TrustSection
 * Consolidated 3-pillar overview of verified account security, privacy controls, and data transparency.
 */
function TrustSection() {
  const { t } = useTranslation();

  return (
    <section
      id="trust"
      className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
            {t("landing.trust.eyebrow")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("landing.trust.title")}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t("landing.trust.subtitle")}
          </p>
          <div className="pt-1">
            <Link
              to={ROUTES.SECURITY}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
            >
              <span>{t("landing.trust.exploreSecurity")}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TRUST_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Reveal key={cat.key} delay={idx * 100}>
                <article className="group h-full p-6 sm:p-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]/45 hover:-translate-y-1 hover:shadow-md transition-all duration-300 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
                      {cat.number}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {t(`landing.trust.items.${cat.key}.title`)}
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {t(`landing.trust.items.${cat.key}.description`)}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default TrustSection;
