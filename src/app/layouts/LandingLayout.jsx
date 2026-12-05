import { useState, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/constants/routes";
import { APP_CONFIG } from "@/constants/appConstants";
import { authStore } from "@/features/auth/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { LANGUAGE_METADATA, SUPPORTED_UI_LANGUAGES } from "@/i18n";
import Logo from "@/components/common/Logo";
import { ArrowRight, Menu, Moon, Sun, X, Globe } from "lucide-react";

const PRIMARY_NAV_LINKS = [
  { key: "features", to: ROUTES.FEATURES },
  { key: "security", to: ROUTES.SECURITY },
  { key: "help", to: ROUTES.HELP },
];

const FOOTER_GROUPS = [
  {
    key: "product",
    links: [
      { key: "features", to: ROUTES.FEATURES },
      { key: "security", to: ROUTES.SECURITY },
    ],
  },
  {
    key: "resources",
    links: [{ key: "help", to: ROUTES.HELP }],
  },
  {
    key: "legal",
    links: [
      { key: "privacy", to: ROUTES.PRIVACY },
      { key: "terms", to: ROUTES.TERMS },
    ],
  },
];

/**
 * LandingLayout
 * Streamlined public layout for SAMVOX's 6-route public architecture.
 */
export function LandingLayout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { resolvedTheme, toggleTheme } = useTheme();
  const isAuthenticated = authStore((state) => state.isAuthenticated);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Scroll to top on route navigation when no hash fragment is present
  useEffect(() => {
    if (!location.hash && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [location.pathname, location.hash]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* 1. PUBLIC NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              to={ROUTES.HOME}
              onClick={closeMobileMenu}
              className="focus-visible:rounded-lg focus-visible:outline-none"
              aria-label={t("nav.homeAriaLabel")}
            >
              <Logo size="md" showSubtitle />
            </Link>

            <nav
              className="hidden md:flex items-center gap-2"
              aria-label={t("landing.navAriaLabel")}
            >
              {PRIMARY_NAV_LINKS.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to === ROUTES.HELP && location.pathname.startsWith("/help/"));
                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                      isActive
                        ? "bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
                    }`}
                  >
                    {t(`publicNav.items.${item.key}.label`)}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === "dark"
                  ? t("publicNav.switchToLight")
                  : t("publicNav.switchToDark")
              }
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2.5">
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
            {PRIMARY_NAV_LINKS.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                onClick={closeMobileMenu}
                className="flex items-center min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
              >
                {t(`publicNav.items.${item.key}.label`)}
              </Link>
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
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
            <div className="lg:col-span-2 space-y-4">
              <Logo size="sm" showSubtitle />
              <p className="text-sm text-[var(--text-muted)] max-w-xs leading-relaxed">
                {t("landing.footer.summary")}
              </p>

              {/* Language Switcher */}
              <div className="inline-flex items-center gap-2 pt-1">
                <Globe className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                <label htmlFor="footer-language-select" className="sr-only">
                  {t("publicNav.languageLabel")}
                </label>
                <select
                  id="footer-language-select"
                  value={i18n.resolvedLanguage || i18n.language || "en"}
                  onChange={handleLanguageChange}
                  className="h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                >
                  {SUPPORTED_UI_LANGUAGES.map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_METADATA[code]?.nativeLabel || code.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {FOOTER_GROUPS.map((group) => (
              <div key={group.key} className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {t(`publicNav.footerGroups.${group.key}`)}
                </h3>
                <ul className="space-y-2 text-sm">
                  {group.links.map((link) => (
                    <li key={link.key}>
                      <Link
                        to={link.to}
                        className="hover:text-[var(--text-primary)] transition-colors"
                      >
                        {t(`publicNav.footerLinks.${link.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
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
