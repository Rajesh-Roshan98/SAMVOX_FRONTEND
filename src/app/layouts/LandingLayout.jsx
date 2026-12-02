import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/constants/routes";
import { APP_CONFIG } from "@/constants/appConstants";
import Logo from "@/components/common/Logo";
import { ArrowRight, ShieldCheck, MessageSquareCode } from "lucide-react";

/**
 * LandingLayout
 * Public storefront layout providing brand navigation, primary actions, and platform footer.
 */
export function LandingLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* 1. PUBLIC NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to={ROUTES.HOME}
            className="focus-visible:rounded-lg focus-visible:outline-none"
            aria-label={t("nav.homeAriaLabel")}
          >
            <Logo size="md" showSubtitle />
          </Link>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
            aria-label={t("landing.navAriaLabel")}
          >
            <a href="#overview" className="hover:text-[var(--text-primary)] transition-colors">
              Overview
            </a>
            <a href="#capabilities" className="hover:text-[var(--text-primary)] transition-colors">
              Capabilities
            </a>
            <a href="#continuity" className="hover:text-[var(--text-primary)] transition-colors">
              Multi-Device
            </a>
            <a href="#trust" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy &amp; Trust
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="px-3.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {t("landing.signIn")}
            </Link>

            <Link
              to={ROUTES.AUTH.REGISTER}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
            >
              <span>{t("landing.getStarted")}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. STOREFRONT MAIN CONTENT */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 3. PUBLIC FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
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

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Application
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <Link to={ROUTES.AUTH.LOGIN} className="hover:text-[var(--text-primary)] transition-colors">
                    Sign In to SAMVOX
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.AUTH.REGISTER} className="hover:text-[var(--text-primary)] transition-colors">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.AUTH.FORGOT_PASSWORD} className="hover:text-[var(--text-primary)] transition-colors">
                    Account Recovery
                  </Link>
                </li>
              </ul>
            </div>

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

          <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <p>&copy; {new Date().getFullYear()} {APP_CONFIG?.NAME || "SAMVOX"}. {APP_CONFIG?.TAGLINE || "Real-time communication"}.</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Engineered with privacy and device continuity from first principles.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingLayout;