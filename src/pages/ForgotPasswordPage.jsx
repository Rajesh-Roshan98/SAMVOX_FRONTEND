import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';

/**
 * ForgotPasswordPage
 * Allows users to initiate the account recovery flow via email verification token.
 * Note: Recovery dispatch connects to the backend in Phase 3.
 */
function ForgotPasswordPage() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1 UI stub. Backend recovery workflow connects in Phase 3.
  };

  return (
    <div className="space-y-6">
      
      {/* ================= HEADER ================= */}
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Account Recovery
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Enter your registered email to receive a recovery token
        </p>
      </div>

      {/* ================= RECOVERY FORM ================= */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Email Address Field */}
        <div className="space-y-1">
          <label
            htmlFor="forgot-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="forgot-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@domain.com"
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
          <span>Send Recovery Link</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* ================= BACK NAVIGATION ================= */}
      <div className="text-center pt-2 text-xs">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to sign in</span>
        </Link>
      </div>

    </div>
  );
}

// ================= EXPORTS =================
export default ForgotPasswordPage;
