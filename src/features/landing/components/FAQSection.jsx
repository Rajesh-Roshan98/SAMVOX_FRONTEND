import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import Reveal from "@/features/landing/components/Reveal";

const FAQ_KEYS = ["howItWorks", "multiDevice", "accountProtection", "pricing"];

/**
 * FAQSection
 * Accessible accordion answering common visitor questions grounded in actual SAMVOX capabilities.
 */
function FAQSection() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section
      id="faq"
      className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
            {t("landing.faq.eyebrow")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("landing.faq.title")}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t("landing.faq.subtitle")}
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-app)]">
          {FAQ_KEYS.map((key, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${key}`;
            const buttonId = `faq-button-${key}`;

            return (
              <div key={key} className="px-5 sm:px-6">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(idx)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded"
                  >
                    <span>{t(`landing.faq.items.${key}.question`)}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[var(--brand-primary)]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 text-sm text-[var(--text-secondary)] leading-relaxed"
                  >
                    {t(`landing.faq.items.${key}.answer`)}
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FAQSection;
