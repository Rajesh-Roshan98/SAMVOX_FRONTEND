import { Settings, Shield } from 'lucide-react';

/**
 * SettingsPage
 * Authenticated Workspace & Account Configuration Shell.
 * Note: Session revocation, notification controls, and privacy settings connect in Phase 4 & 10.
 */
function SettingsPage() {
  return (
    <div className="h-full flex items-center justify-center p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-4 p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center mx-auto">
          <Settings className="w-6 h-6" />
        </div>

        {/* ================= TITLE & OVERVIEW ================= */}
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Application Preferences
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Route: /settings. Multi-device session revocation, notification controls, and privacy toggles connect in Phase 4 &amp; 10.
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
export default SettingsPage;
