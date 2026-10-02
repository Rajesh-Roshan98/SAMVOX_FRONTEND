import { User, Shield } from 'lucide-react';

/**
 * ProfilePage
 * Authenticated User Profile Management Shell.
 * Note: Avatar uploads, handle validation, and bio configuration connect in Phase 10.
 */
function ProfilePage() {
  return (
    <div className="h-full flex items-center justify-center p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-4 p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center mx-auto">
          <User className="w-6 h-6" />
        </div>

        {/* ================= TITLE & OVERVIEW ================= */}
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Personal Identity &amp; Profile
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Route: /profile. Avatar management, handle validation, and bio configuration connect in Phase 10.
          </p>
        </div>

        {/* ================= SECURITY CALLOUT ================= */}
        <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[11px] text-[var(--text-muted)] flex items-center justify-center gap-1.5 font-mono">
          <Shield className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
          <span>Protected Route Boundary Verified</span>
        </div>

      </div>
    </div>
  );
}

// ================= EXPORTS =================
export default ProfilePage;
