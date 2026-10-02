import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowRight, Lock } from 'lucide-react';

/**
 * ResetPasswordPage
 * Allows authenticated or token-verified users to set a new cryptographic password.
 * Note: Password hashing and validation connect in Phase 3.
 */
function ResetPasswordPage() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1 UI stub. Backend reset connects in Phase 3.
  };

  return (
    <div className="space-y-6">
      
      {/* ================= HEADER ================= */}
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Set New Password
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Create a secure password for your SAMVOX identity
        </p>
      </div>

      {/* ================= RESET FORM ================= */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* New Password Field */}
        <div className="space-y-1">
          <label
            htmlFor="reset-new-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            New Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="reset-new-password"
              type="password"
              name="newPassword"
              autoComplete="new-password"
              placeholder="••••••••••••"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-1">
          <label
            htmlFor="reset-confirm-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Confirm Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="reset-confirm-password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="••••••••••••"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
        >
          <span>Update Password</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* ================= FOOTER / RETURN ================= */}
      <div className="text-center pt-2 text-xs">
        <Link
          to={ROUTES.LOGIN}
          className="font-medium text-[var(--brand-primary)] hover:underline"
        >
          Return to sign in
        </Link>
      </div>

    </div>
  );
}

// ================= EXPORTS =================
export default ResetPasswordPage;
