import { useTranslation } from "react-i18next";
import { ArrowDown, Sparkles } from "lucide-react";

import landingHeroShowcaseImg from "@/assets/images/landing-hero-showcase.jpg";
import ProductPreview from "@/features/landing/components/ProductPreview";
import CapabilityPillars from "@/features/landing/components/CapabilityPillars";
import DeviceContinuitySection from "@/features/landing/components/DeviceContinuitySection";
import TrustSection from "@/features/landing/components/TrustSection";
import FAQSection from "@/features/landing/components/FAQSection";
import Reveal from "@/features/landing/components/Reveal";

/**
 * LandingPage
 * Public product showcase inspired by WhatsApp/Discord visual storytelling.
 * Authentication actions live exclusively in the top navbar.
 */
function LandingPage() {
  const { t } = useTranslation();

  return (
    <div id="top" className="w-full">
      {/* 1. HERO SECTION (Visual Product Storytelling) */}
      <section className="pt-10 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Headline & Exploration */}
          <Reveal className="lg:col-span-6 text-center lg:text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{t("landing.hero.eyebrow")}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.08]">
              {t("landing.heroTitle")}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl mx-auto lg:mx-0">
              {t("landing.heroSubtitle")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#capabilities"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] hover:-translate-y-0.5 transition-all duration-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>{t("landing.nav.features")}</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#overview"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>{t("landing.nav.howItWorks")}</span>
              </a>
            </div>
          </Reveal>

          {/* Right: Illustrated Hero Showcase with Ambient Motion */}
          <Reveal delay={120} className="lg:col-span-6">
            <div className="relative">
              {/* Subtle Brand Ambient Glow */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[var(--brand-primary)]/15 via-transparent to-[var(--brand-accent)]/15 blur-2xl animate-samvox-glow pointer-events-none"
              />
              <div className="relative rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 sm:p-4 shadow-lg overflow-hidden animate-samvox-float">
                <img
                  src={landingHeroShowcaseImg}
                  alt={t("landing.preview.badge")}
                  className="w-full h-auto rounded-xl object-cover select-none"
                />
              </div>
            </div>
          </Reveal>
        </div>

        {/* 2. PRODUCT INTERFACE PREVIEW */}
        <Reveal delay={180} className="mt-14 sm:mt-20">
          <ProductPreview />
        </Reveal>
      </section>

      {/* 3. CORE CAPABILITIES */}
      <CapabilityPillars />

      {/* 4. MULTI-DEVICE EXPERIENCE */}
      <DeviceContinuitySection />

      {/* 5. PRIVACY & SECURITY */}
      <TrustSection />

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <FAQSection />
    </div>
  );
}

export default LandingPage;
