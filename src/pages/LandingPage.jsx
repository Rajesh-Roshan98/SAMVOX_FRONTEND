import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { ArrowRight, ShieldCheck, Sparkles, LogIn } from 'lucide-react';

// ==========================================
// Modular Storefront Sections
// ==========================================
import ProductPreview from '@/features/landing/components/ProductPreview';
import CapabilityPillars from '@/features/landing/components/CapabilityPillars';
import DeviceContinuitySection from '@/features/landing/components/DeviceContinuitySection';
import TrustSection from '@/features/landing/components/TrustSection';

/**
 * LandingPage
 * The public product storefront for SAMVOX.
 * Communicates product vision, real-time capabilities, device continuity, and trust.
 */
function LandingPage() {
  return (
    <div className="w-full">
      
      {/* =========================================================================
          1. HERO SECTION (Value Proposition & Product Preview)
         ========================================================================= */}
      <section className="pt-12 sm:pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
            <span>Samvaad + Voice — Real-Time Communication</span>
          </div>

          {/* Main Product Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12]">
            Where Conversations Connect.
          </h1>

          {/* Subtitle / Value Proposition */}
          <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-2xl mx-auto">
            Engineered for genuine human dialogue and clear voice expression. A distraction-free communication platform featuring verified multi-device continuity, real-time message delivery, and cryptographic privacy.
          </p>

          {/* Primary & Secondary Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={ROUTES.AUTH.REGISTER}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <span>Start Your Samvaad</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to={ROUTES.AUTH.LOGIN}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <LogIn className="w-4 h-4 text-[var(--text-muted)]" />
              <span>Sign In to Workspace</span>
            </Link>
          </div>

          {/* Architecture Trust Highlights */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)]" />
              Dual-Cookie Anti-CSRF
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--online)]" />
              Multi-Device Session Sync
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-accent)]" />
              Zero Ad Telemetry
            </span>
          </div>

        </div>

        {/* Product Experience Preview Window */}
        <div className="mt-14 sm:mt-18">
          <ProductPreview />
        </div>
      </section>

      {/* =========================================================================
          2. CORE CAPABILITY PILLARS
         ========================================================================= */}
      <CapabilityPillars />

      {/* =========================================================================
          3. MULTI-DEVICE SESSION CONTINUITY DEEP-DIVE
         ========================================================================= */}
      <DeviceContinuitySection />

      {/* =========================================================================
          4. ARCHITECTURAL PRIVACY & TRUST
         ========================================================================= */}
      <TrustSection />

      {/* =========================================================================
          5. BOTTOM CONVERSION CALL TO ACTION
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--bg-surface-elevated)]/60 border-t border-[var(--border-subtle)] text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Ready to experience focused communication?
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Create an account in seconds. Seamlessly connect across your phone, tablet, and workstation with verified hardware identity.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={ROUTES.AUTH.REGISTER}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-lg text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

// ================= EXPORTS =================
export default LandingPage;
