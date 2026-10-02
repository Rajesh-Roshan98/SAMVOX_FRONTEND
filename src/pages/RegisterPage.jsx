import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowRight, Lock, Mail, User, ShieldCheck } from 'lucide-react';

/**
 * RegisterPage
 * Public onboarding registration form for new SAMVOX members.
 * Note: Full user registration dispatch and identity confirmation connect in Phase 3.
 */
function RegisterPage() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1: Routing & UI only. Authentication logic is scheduled for Phase 3.
  };

  return (
    <div className="space-y-6">
      
      {/* ================= HEADER ================= */}
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Create Account
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Join SAMVOX for clean, verified real-time communication
        </p>
      </div>

      {/* ================= REGISTRATION FORM ================= */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Display Name Field */}
        <div className="space-y-1">
          <label
            htmlFor="register-displayname"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Display Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <User className="w-4 h-4" />
            </span>
            <input
              id="register-displayname"
              type="text"
              name="displayName"
              autoComplete="name"
              placeholder="e.g. Aarav Kapoor"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Email Address Field */}
        <div className="space-y-1">
          <label
            htmlFor="register-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@domain.com"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1">
          <label
            htmlFor="register-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus-visible:ring-2 focus-visible:border-[var(--brand-primary)]"
              required
            />
          </div>
        </div>

        {/* Security & Verification Callout */}
        <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[11px] text-[var(--text-muted)] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
          <span>
            Every account is guarded by multi-device session verification and dual-cookie encryption.
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
        >
          <span>Create SAMVOX Account</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* ================= FOOTER / SWITCH ROUTE ================= */}
      <div className="text-center pt-2 text-xs text-[var(--text-secondary)]">
        <span>Already have an account? </span>
        <Link
          to={ROUTES.LOGIN}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          Sign in
        </Link>
      </div>

    </div>
  );
}

// ================= EXPORTS =================
export default RegisterPage;
