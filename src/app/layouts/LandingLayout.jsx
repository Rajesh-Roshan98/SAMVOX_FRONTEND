import { useState, useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/constants/routes";
import { APP_CONFIG } from "@/constants/appConstants";
import { authStore } from "@/features/auth/store/authStore";
import Logo from "@/components/common/Logo";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { key: "features", href: "#capabilities" },
  { key: "howItWorks", href: "#overview" },
  { key: "multiDevice", href: "#continuity" },
  { key: "security", href: "#trust" },
  { key: "faq", href: "#faq" },
];

/**
 * LandingLayout
 * Shared public storefront layout with responsive accessible header, mobile menu, and structured footer.
 */
export function LandingLayout() {
  const { t } = useTranslation();
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* 1. PUBLIC NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to={ROUTES.HOME}
            onClick={closeMobileMenu}
            className="focus-visible:rounded-lg focus-visible:outline-none"
            aria-label={t("nav.homeAriaLabel")}
          >
            <Logo size="md" showSubtitle />
          </Link>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
            aria-label={t("landing.navAriaLabel")}
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded px-1 py-0.5"
              >
                {t(`landing.nav.${item.key}`)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  to={ROUTES.CHAT.BASE}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
                >
                  <span>{t("landing.openWorkspace")}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    to={ROUTES.AUTH.LOGIN}
                    className="px-3.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    {t("landing.signIn")}
                  </Link>

                  <Link
                    to={ROUTES.AUTH.REGISTER}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    <span>{t("landing.getStarted")}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-expanded={isMobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={isMobileMenuOpen ? t("common.close") : t("landing.navAriaLabel")}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <nav
            id="landing-mobile-menu"
            aria-label={t("landing.navAriaLabel")}
            className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-2"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={closeMobileMenu}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
              >
                {t(`landing.nav.${item.key}`)}
              </a>
            ))}

            <div className="pt-3 mt-2 border-t border-[var(--border-subtle)] flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to={ROUTES.CHAT.BASE}
                  onClick={closeMobileMenu}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors"
                >
                  <span>{t("landing.openWorkspace")}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    to={ROUTES.AUTH.LOGIN}
                    onClick={closeMobileMenu}
                    className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
                  >
                    {t("landing.signIn")}
                  </Link>
                  <Link
                    to={ROUTES.AUTH.REGISTER}
                    onClick={closeMobileMenu}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors"
                  >
                    <span>{t("landing.getStarted")}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* 2. STOREFRONT MAIN CONTENT */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 3. PUBLIC FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            <div className="space-y-3">
              <Logo size="sm" showSubtitle />
              <p className="text-sm text-[var(--text-muted)] max-w-xs leading-relaxed">
                {t("landing.footer.summary")}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {t("landing.footer.product")}
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <a href="#capabilities" className="hover:text-[var(--text-primary)] transition-colors">
                    {t("landing.nav.features")}
                  </a>
                </li>
                <li>
                  <a href="#overview" className="hover:text-[var(--text-primary)] transition-colors">
                    {t("landing.nav.howItWorks")}
                  </a>
                </li>
                <li>
                  <a href="#continuity" className="hover:text-[var(--text-primary)] transition-colors">
                    {t("landing.nav.multiDevice")}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {t("landing.footer.resources")}
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <a href="#trust" className="hover:text-[var(--text-primary)] transition-colors">
                    {t("landing.nav.security")}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[var(--text-primary)] transition-colors">
                    {t("landing.nav.faq")}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <p>
              &copy; {new Date().getFullYear()} {APP_CONFIG?.NAME || "SAMVOX"}. {APP_CONFIG?.TAGLINE || "Real-time communication"}.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {t("landing.footer.tagline")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingLayout;
