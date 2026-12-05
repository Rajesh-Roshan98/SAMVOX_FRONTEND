import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquare, Users, Mic, SlidersHorizontal, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import Reveal from "@/features/landing/components/Reveal";

const CAPABILITY_ITEMS = [
  { key: "messaging", number: "01", icon: MessageSquare },
  { key: "groups", number: "02", icon: Users },
  { key: "media", number: "03", icon: Mic },
  { key: "control", number: "04", icon: SlidersHorizontal },
];

/**
 * CapabilityPillars
 * Four user-oriented capability categories with staggered entrance & hover micro-interactions.
 */
function CapabilityPillars() {
  const { t } = useTranslation();

  return (
    <section
      id="capabilities"
      className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mb-14 space-y-3">
          <div className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
            {t("landing.capabilities.eyebrow")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("landing.capabilities.title")}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t("landing.capabilities.subtitle")}
          </p>
          <div className="pt-1">
            <Link
              to={ROUTES.FEATURES}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
            >
              <span>{t("landing.capabilities.exploreAll")}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {CAPABILITY_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.key} delay={idx * 90}>
                <article className="group h-full p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]/45 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-primary-fg)] group-hover:scale-105 transition-all duration-300 flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
                        {item.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">
                        {t(`landing.capabilities.items.${item.key}.title`)}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {t(`landing.capabilities.items.${item.key}.description`)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[var(--border-subtle)] text-xs font-medium text-[var(--brand-primary)]">
                    {t(`landing.capabilities.items.${item.key}.benefit`)}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CapabilityPillars;
