import { Link, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { useTheme } from '../../hooks/useTheme';
import { Sun, Moon, Laptop, ArrowLeft } from 'lucide-react';

export default function AuthLayout() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      
      {/* Top Header Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <Link
          to={ROUTES.LANDING}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        {/* Minimal Theme Switcher */}
        <div
          className="inline-flex items-center p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
          role="radiogroup"
          aria-label="Theme options"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-1 rounded text-xs transition-colors ${
              theme === 'light'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Light Mode"
            aria-label="Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-1 rounded text-xs transition-colors ${
              theme === 'dark'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Dark Mode"
            aria-label="Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('system')}
            className={`p-1 rounded text-xs transition-colors ${
              theme === 'system'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="System Theme"
            aria-label="System Theme"
          >
            <Laptop className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Auth Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          
          {/* Brand Monogram */}
          <div className="text-center space-y-2">
            <Link to={ROUTES.LANDING} className="inline-flex items-center justify-center">
              <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center font-bold text-xl font-mono shadow-sm">
                S
              </div>
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {APP_CONFIG.NAME}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Where Conversations Connect
            </p>
          </div>

          {/* Form Container */}
          <div className="p-6 sm:p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
            <Outlet />
          </div>

        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="py-4 text-center text-xs text-[var(--text-muted)]">
        SAMVOX &bull; Phase 1 Client Workspace
      </footer>

    </div>
  );
}
