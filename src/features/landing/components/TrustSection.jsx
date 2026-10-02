import { Shield, EyeOff, Lock, UserX } from 'lucide-react';

/**
 * Trust & Security Points
 * Highlight SAMVOX's privacy guarantees:
 * 1. Zero Surveillance Telemetry
 * 2. Dual-Cookie Security Protocol
 * 3. Rate-Limited & Hardened Endpoints
 * 4. Complete User Autonomy
 */
const TRUST_POINTS = [
  {
    icon: EyeOff,
    title: 'Zero Surveillance Telemetry',
    description:
      'We do not sell data, profile your social interactions, or inject advertising trackers into your conversation stream.',
  },
  {
    icon: Lock,
    title: 'Dual-Cookie Security Protocol',
    description:
      'Tokens are isolated in HTTP-only, SameSite cookies guarded by cryptographic CSRF tokens to shield against cross-site exploitation.',
  },
  {
    icon: Shield,
    title: 'Rate-Limited & Hardened',
    description:
      'Backend endpoints employ strict burst protection and origin validation to protect users from spam, brute-force, and scraping.',
  },
  {
    icon: UserX,
    title: 'Complete User Autonomy',
    description:
      'Mute or block contacts cleanly. Manage your personal visibility, remove devices, and wipe account data whenever you choose.',
  },
];

function TrustSection() {
  return (
    <section id="trust" className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ================= SECTION HEADER ================= */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
            Privacy &amp; Trust
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Security built into the protocol, not added as a marketing afterthought.
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Your conversations are personal. SAMVOX treats privacy as an engineering contract enforced at the network, cookie, and application layers.
          </p>
        </div>

        {/* ================= TRUST CARDS GRID ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_POINTS.map((pt) => {
            const Icon = pt.icon;
            return (
              <div
                key={pt.title}
                className="p-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {pt.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {pt.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

// ================= EXPORTS =================
export default TrustSection;
