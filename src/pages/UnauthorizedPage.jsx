import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

/**
 * UnauthorizedPage (403 Forbidden)
 * Displays when an unauthenticated or permission-deficient session attempts to access a protected workspace route.
 */
function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-xl border border-[var(--destructive)]/30 bg-[var(--bg-surface)] shadow-sm">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--destructive-subtle)] text-[var(--destructive)] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>

        {/* ================= 403 CODE & MESSAGE ================= */}
        <div className="space-y-1">
          <div className="text-3xl font-extrabold tracking-tight font-mono text-[var(--destructive)]">
            403
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Unauthorized Access
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            You do not have the required session permissions to view this conversation room or resource.
          </p>
        </div>

        {/* ================= RETURN ACTION ================= */}
        <div className="pt-2">
          <Link
            to={ROUTES.LANDING}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Safety</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

// ================= EXPORTS =================
export default UnauthorizedPage;
