import { Laptop, Smartphone, Tablet, KeyRound, CheckCircle2 } from 'lucide-react';

/**
 * Device Continuity Showcase Section
 * Explains and visualizes SAMVOX's cryptographic multi-device session engine:
 * - Independent session refresh cycles
 * - Hardware terminal transparency
 * - Instant remote device revocation
 */
function DeviceContinuitySection() {
  return (
    <section id="continuity" className="py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* ================= LEFT: TEXT & VALUE PROPOSITION (5 cols) ================= */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)]">
              Multi-Device Engine
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Your conversations move with you across verified devices.
            </h2>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Unlike chat applications that unceremoniously log you out of your desktop when opening mobile, SAMVOX treats every device as an authenticated client with its own cryptographic session.
            </p>

            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>
                  <strong>Independent Refresh Lifecycles:</strong> Rotating tokens ensure a compromised browser session cannot jeopardize other devices.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>
                  <strong>Full Session Transparency:</strong> View OS, browser, IP address, and last activity for every connected terminal.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>
                  <strong>Instant Remote Revocation:</strong> Revoke any session with a single click from any device you currently hold.
                </span>
              </li>
            </ul>
          </div>

          {/* ================= RIGHT: VISUAL ACTIVE SESSIONS TERMINAL (7 cols) ================= */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] space-y-4">
              
              {/* Terminal Window Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[var(--brand-primary)]" />
                  <span className="text-xs font-mono font-semibold uppercase text-[var(--text-primary)]">
                    Active Verified Sessions
                  </span>
                </div>
                <span className="text-xs font-mono text-[var(--online)]">
                  3 Devices Synchronized
                </span>
              </div>

              {/* Device 1: Current Desktop Session */}
              <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        Windows Workstation
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
                        Current Device
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] font-mono">
                      Chrome 122 • New Delhi, IN
                    </p>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-[var(--online)]" title="Active now" />
              </div>

              {/* Device 2: Mobile Phone Session */}
              <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        Pixel 8 Pro
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Mobile Client
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] font-mono">
                      PWA Client • Active 4m ago
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-2.5 py-1 rounded text-xs text-[var(--destructive)] border border-[var(--border-subtle)] hover:bg-[var(--destructive-subtle)] transition-colors"
                >
                  Revoke
                </button>
              </div>

              {/* Device 3: Tablet Browser Session */}
              <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] flex items-center justify-center">
                    <Tablet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        iPad Air
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Tablet Browser
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] font-mono">
                      Safari 17 • Active yesterday
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-2.5 py-1 rounded text-xs text-[var(--destructive)] border border-[var(--border-subtle)] hover:bg-[var(--destructive-subtle)] transition-colors"
                >
                  Revoke
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

// ================= EXPORTS =================
export default DeviceContinuitySection;
