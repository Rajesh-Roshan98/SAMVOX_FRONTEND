import { useTranslation } from "react-i18next";
import { Laptop, Smartphone, Tablet, CheckCircle2, MonitorSmartphone } from "lucide-react";
import landingMultiDeviceImg from "@/assets/images/landing-multi-device.jpg";
import Reveal from "@/features/landing/components/Reveal";

const SAMPLE_DEVICES = [
  { key: "desktop", icon: Laptop, badgeBg: "bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]", active: true },
  { key: "mobile", icon: Smartphone, badgeBg: "bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)]", active: false },
  { key: "tablet", icon: Tablet, badgeBg: "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]", active: false },
];

/**
 * DeviceContinuitySection
 * Dedicated product demonstration of multi-device access and session visibility.
 */
function DeviceContinuitySection() {
  const { t } = useTranslation();

  return (
    <section
      id="continuity"
      className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

          {/* Right: Multi-Device Illustration + Session Overview */}
          <Reveal delay={120} className="lg:col-span-7">
            <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] space-y-4 shadow-sm">
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <img
                  src={landingMultiDeviceImg}
                  alt={t("landing.continuity.title")}
                  className="w-full h-48 sm:h-56 object-cover hover:scale-[1.02] transition-transform duration-500 select-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pb-2.5 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <MonitorSmartphone className="w-4 h-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {t("landing.continuity.previewHeader")}
                  </span>
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                  {t("landing.continuity.previewLabel")}
                </span>
              </div>

              <div className="space-y-2.5">
                {SAMPLE_DEVICES.map((device) => {
                  const Icon = device.icon;
                  return (
                    <div
                      key={device.key}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]/40 transition-colors duration-200 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${device.badgeBg}`}>
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {t(`landing.continuity.devices.${device.key}.name`)}
                            </span>
                            {device.active && (
                              <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] animate-pulse" />
                                {t("landing.continuity.currentBadge")}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] truncate">
                            {t(`landing.continuity.devices.${device.key}.meta`)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-md border shrink-0 ${
                          device.active
                            ? "border-[var(--brand-primary)]/30 bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {device.active
                          ? t("landing.continuity.statusActive")
                          : t("landing.continuity.statusManaged")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default DeviceContinuitySection;
