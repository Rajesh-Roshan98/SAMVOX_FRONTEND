import { MessageSquare, Smartphone, Mic, ShieldCheck } from 'lucide-react';

/**
 * Architectural Capability Pillars
 * The 4 core architectural commitments of SAMVOX:
 * 1. Real-Time Samvaad (WebSocket & message channels)
 * 2. Device Identity (Multi-device session synchronization)
 * 3. Authentic Voice (Rich voice notes & audio streaming)
 * 4. Architectural Trust (Dual-cookie security & zero telemetry)
 */
const CAPABILITIES = [
  {
    icon: MessageSquare,
    tag: 'Real-Time Samvaad',
    title: 'Focused Direct & Group Dialogue',
    description:
      'Engineered with dedicated WebSocket gateways and persistent message channels. Read receipts, typing indicators, and threaded replies connect naturally without latency.',
    detail: 'Delivery & seen receipts • Structured group permissions',
  },
  {
    icon: Smartphone,
    tag: 'Device Identity',
    title: 'Multi-Device Session Continuity',
    description:
      'Stay connected across your phone, tablet, and desktop simultaneously. View every active logged-in device, track login locations, and revoke stale sessions instantly.',
    detail: 'Hardware fingerprinting • Remote session revocation',
  },
  {
    icon: Mic,
    tag: 'Authentic Voice',
    title: 'Natural Audio & Media Expression',
    description:
      'Communication is more than plain text. Share rich voice notes, structured attachments, and imagery through a reliable, streaming upload engine.',
    detail: 'Audio playback waveforms • Media validation',
  },
  {
    icon: ShieldCheck,
    tag: 'Architectural Trust',
    title: 'Dual-Cookie Security & Zero Telemetry',
    description:
      'Your conversation is private. Built with strict HTTP-only authentication, anti-CSRF token verification, and zero advertising or third-party behavioral trackers.',
    detail: 'Anti-CSRF protection • Rate-limited endpoints',
  },
];

function CapabilityPillars() {
  return (
    <section id="capabilities" className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ================= SECTION HEADER ================= */}
        <div className="max-w-3xl mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
            Core Architecture
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Engineered for genuine dialogue, not attention capture.
          </h2>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Every layer of SAMVOX was designed around four architectural pillars to ensure your conversations remain clear, immediate, and completely under your control.
          </p>
        </div>

        {/* ================= 4 PILLARS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.tag}
                className="p-6 sm:p-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition-colors space-y-4"
              >
                {/* Pillar Header & Tag */}
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[var(--text-muted)] font-medium">
                    {cap.tag}
                  </span>
                </div>

                {/* Pillar Title & Description */}
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {cap.description}
                  </p>
                </div>

                {/* Pillar Technical Highlight */}
                <div className="pt-3 border-t border-[var(--border-subtle)] text-xs font-mono text-[var(--brand-primary)]">
                  {cap.detail}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

// ================= EXPORTS =================
export default CapabilityPillars;
