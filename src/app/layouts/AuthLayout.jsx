import { Link, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import Logo from '../../components/common/Logo';
import { ArrowLeft } from 'lucide-react';

/**
 * AuthLayout
 * Centered container shell for public authentication forms (/login, /register, /forgot-password, /reset-password).
 */
function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      
      {/* =========================================================================
          1. HEADER (Return navigation to landing page)
         ========================================================================= */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <Link
          to={ROUTES.LANDING}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* =========================================================================
          2. AUTHENTICATION CARD CONTAINER
         ========================================================================= */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          
          {/* Brand Logo & Subtitle */}
          <div className="text-center">
            <Link to={ROUTES.LANDING} className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-lg">
              <Logo size="lg" layout="vertical" showSubtitle />
            </Link>
          </div>

          {/* Form Card */}
          <div className="p-6 sm:p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
            <Outlet />
          </div>

        </div>
      </main>

      {/* =========================================================================
          3. MINIMAL COPYRIGHT FOOTER
         ========================================================================= */}
      <footer className="py-4 text-center text-xs text-[var(--text-muted)]">
        SAMVOX &bull; Secure Real-Time Workspace
      </footer>

    </div>
  );
}

// ================= EXPORTS =================
export default AuthLayout;
