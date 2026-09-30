import { Link, Outlet } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { Sun, Moon, Laptop, ArrowRight, ShieldCheck, MessageSquareCode } from 'lucide-react';

export default function LandingLayout() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Public Storefront Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & Brand Identity */}
          <Link
            to={ROUTES.LANDING}
            className="flex items-center gap-3 group focus-visible:rounded-lg"
            aria-label="SAMVOX Home"
          >
            {/* Signature SAMVOX Monogram Icon */}
            <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center font-bold text-lg tracking-wider shadow-sm transition-transform duration-150 group-hover:scale-105">
              <span className="font-mono">S</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-lg leading-tight text-[var(--text-primary)]">
                {APP_CONFIG.NAME}
              </span>
              <span className="text-[10px] tracking-wider uppercase font-medium text-[var(--brand-primary)]">
                Samvaad & Voice
              </span>
            </div>
          </Link>

          {/* Center Navigation Anchors (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]">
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
              Privacy & Trust
            </a>
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Theme Selector (Light, Dark, System) */}
            <div
              className="inline-flex items-center p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
              role="radiogroup"
              aria-label="Theme options"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-md text-xs transition-colors ${
                  theme === 'light'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title="Light Mode"
                aria-label="Select Light Theme"
                aria-checked={theme === 'light'}
                role="radio"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-md text-xs transition-colors ${
                  theme === 'dark'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title="Dark Mode"
                aria-label="Select Dark Theme"
                aria-checked={theme === 'dark'}
                role="radio"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTheme('system')}
                className={`p-1.5 rounded-md text-xs transition-colors ${
                  theme === 'system'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title={`Device Default (${resolvedTheme})`}
                aria-label="Follow System Theme"
                aria-checked={theme === 'system'}
                role="radio"
              >
                <Laptop className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Public Entry Actions */}
            <Link
              to={ROUTES.LOGIN}
              className="hidden sm:inline-flex px-3.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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

      {/* Main Public Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Public Storefront Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            
            {/* Column 1: Brand & Philosophy */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center font-bold text-sm">
                  S
                </div>
                <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
                  {APP_CONFIG.NAME}
                </span>
              </div>
              <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
                Samvaad & Voice. An engineered real-time communication platform built from first principles for human clarity, authenticated device continuity, and focused dialogue.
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
                <li className="text-[var(--text-muted)]">CSRF & Dual-Cookie Protocol</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <p>© {new Date().getFullYear()} SAMVOX. Where Conversations Connect.</p>
            <p className="flex items-center gap-1">
              <span>Theme:</span>
              <span className="font-mono text-[var(--text-primary)] capitalize">{theme}</span>
              {theme === 'system' && (
                <span className="font-mono text-[var(--text-muted)]">({resolvedTheme})</span>
              )}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
