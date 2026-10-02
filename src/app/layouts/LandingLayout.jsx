import { Link, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import Logo from '../../components/common/Logo';
import { ArrowRight, ShieldCheck, MessageSquareCode } from 'lucide-react';

/**
 * LandingLayout
 * Public storefront layout providing brand navigation, primary actions, and platform footer.
 */
function LandingLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      
      {/* =========================================================================
          1. PUBLIC NAVIGATION HEADER (Sticky with frosted backdrop blur)
         ========================================================================= */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Mark & Title */}
          <Link
            to={ROUTES.LANDING}
            className="focus-visible:rounded-lg focus-visible:outline-none"
            aria-label="SAMVOX Home"
          >
            <Logo size="md" showSubtitle />
          </Link>

          {/* Desktop Navigation Anchors */}
          <nav 
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
            aria-label="Storefront navigation"
          >
            <a
              href="#overview"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Overview
            </a>
            <a
              href="#capabilities"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Capabilities
            </a>
            <a
              href="#continuity"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Multi-Device
            </a>
            <a
              href="#trust"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Privacy &amp; Trust
            </a>
          </nav>

          {/* Call to Action Entry Points */}
          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.LOGIN}
              className="px-3.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Sign In
            </Link>

            <Link
              to={ROUTES.REGISTER}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </header>

      {/* =========================================================================
          2. STOREFRONT MAIN CONTENT (Renders LandingPage)
         ========================================================================= */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* =========================================================================
          3. PUBLIC FOOTER
         ========================================================================= */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            
            {/* Column 1: Brand & Philosophy */}
            <div className="md:col-span-2 space-y-3">
              <Logo size="sm" showSubtitle />
              <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
                Samvaad &amp; Voice. An engineered real-time communication platform built from first principles for human clarity, authenticated device continuity, and focused dialogue.
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--brand-primary)] pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero third-party tracking. Transparent device identity.</span>
              </div>
            </div>

            {/* Column 2: Navigation Links */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Application
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <Link to={ROUTES.LOGIN} className="hover:text-[var(--text-primary)] transition-colors">
                    Sign In to SAMVOX
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.REGISTER} className="hover:text-[var(--text-primary)] transition-colors">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.FORGOT_PASSWORD} className="hover:text-[var(--text-primary)] transition-colors">
                    Account Recovery
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Architecture & Security */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Platform
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <MessageSquareCode className="w-3.5 h-3.5" />
                  <span>Real-time Socket Gateway</span>
                </li>
                <li className="text-[var(--text-muted)]">Multi-Device Revocable Sessions</li>
                <li className="text-[var(--text-muted)]">CSRF &amp; Dual-Cookie Protocol</li>
              </ul>
            </div>

          </div>

          {/* Bottom Copyright Strip */}
          <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <p>© {new Date().getFullYear()} {APP_CONFIG.NAME}. {APP_CONFIG.TAGLINE}.</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Engineered with privacy and device continuity from first principles.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}

// ================= EXPORTS =================
export default LandingLayout;
