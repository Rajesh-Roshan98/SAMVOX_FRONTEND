import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowRight, Lock, Mail } from 'lucide-react';

/**
 * LoginPage
 * Provides the public credential entry form for SAMVOX workspace users.
 * Note: Authentic authentication handshake and cookie issuance connect in Phase 3.
 */
function LoginPage() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1: Routing & UI only. Authentication logic is scheduled for Phase 3.
  };

  return (
    <div className="space-y-6">
      
      {/* ================= HEADER ================= */}
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Sign In
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Enter your credentials to access your SAMVOX workspace
        </p>
      </div>

      {/* ================= FORM ================= */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Identifier Field (Email or Username) */}
        <div className="space-y-1">
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Email or Username
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="login-email"
              type="text"
              name="identifier"
              autoComplete="username"
              placeholder="you@domain.com or @handle"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Password
            </label>
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-xs text-[var(--brand-primary)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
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
          <span>Sign In to SAMVOX</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* ================= FOOTER / SWITCH ROUTE ================= */}
      <div className="text-center pt-2 text-xs text-[var(--text-secondary)]">
        <span>Don&apos;t have an account? </span>
        <Link
          to={ROUTES.REGISTER}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          Create account
        </Link>
      </div>

    </div>
  );
}

// ================= EXPORTS =================
export default LoginPage;
