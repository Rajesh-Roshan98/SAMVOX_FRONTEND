import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "lucide-react";
import landingMultiDeviceImg from "@/assets/images/landing-multi-device.jpg";
import Reveal from "@/features/landing/components/Reveal";

/**
 * DeviceContinuitySection
 * Concise product demonstration of multi-device access and session visibility.
 */
function DeviceContinuitySection() {
  const { t } = useTranslation();

  return (
    <section
      id="continuity"
      className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Product Benefits */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)]">
              {t("landing.continuity.eyebrow")}
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {t("landing.continuity.title")}
            </h2>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {t("landing.continuity.subtitle")}
            </p>

            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              {["independent", "visibility", "revocation"].map((benefitKey) => (
                <li key={benefitKey} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-[var(--text-primary)]">
                      {t(`landing.continuity.benefits.${benefitKey}.title`)}:
                    </strong>{" "}
                    {t(`landing.continuity.benefits.${benefitKey}.description`)}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Right: Multi-Device Illustration */}
          <Reveal delay={120} className="lg:col-span-7">
            <div className="p-3 sm:p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-sm">
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <img
                  src={landingMultiDeviceImg}
                  alt={t("landing.continuity.title")}
                  className="w-full aspect-[16/10] object-cover hover:scale-[1.02] transition-transform duration-500 select-none"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default DeviceContinuitySection;
