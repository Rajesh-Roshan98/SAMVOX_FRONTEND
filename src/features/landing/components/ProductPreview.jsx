import { Smartphone, Laptop, CheckCheck, Shield, Mic, Send, Radio } from 'lucide-react';
import { LogoMark } from '../../../components/common/Logo';

/**
 * ProductPreview Component
 * A visual representation of the active SAMVOX workspace interface.
 * Highlights: real-time message stream, typing indicator, audio waveform voice note,
 * and multi-device connection status.
 */
function ProductPreview() {
  return (
    <div
      id="overview"
      className="relative w-full max-w-5xl mx-auto rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-md overflow-hidden text-[var(--text-primary)]"
    >
      
      {/* =========================================================================
          1. APPLICATION CHROME / WINDOW STATUS BAR
         ========================================================================= */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
        
        {/* Left: Window Status Dots & Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-default)] inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-subtle)] inline-block" />
          </div>
          <div className="h-4 w-px bg-[var(--border-subtle)] hidden sm:block" />
          <div className="flex items-center gap-2">
            <LogoMark size={20} />
            <span className="font-semibold text-xs tracking-tight text-[var(--text-primary)]">
              SAMVOX Workspace
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] animate-pulse" />
              Connected
            </span>
          </div>
        </div>

        {/* Right: Active Device Session Badges */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Laptop className="w-3 h-3 text-[var(--brand-primary)]" />
            <span className="text-[11px] font-mono">Chrome on Windows</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Smartphone className="w-3 h-3 text-[var(--text-muted)]" />
            <span className="text-[11px] font-mono">Pixel 8 • Active</span>
          </div>
        </div>

      </div>

      {/* =========================================================================
          2. WORKSPACE GRID: ROSTER PANE (4 COLS) + CONVERSATION STREAM (8 COLS)
         ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[440px]">
        
        {/* ----------------------------------------------------
            A. LEFT PANE: RECENT CONVERSATIONS ROSTER
           ---------------------------------------------------- */}
        <div className="hidden md:flex md:col-span-4 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 space-y-2">
          
          <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Recent Samvaad
          </div>

          {/* Active Contact Item (Aarav) */}
          <div className="p-2.5 rounded-lg border border-[var(--brand-primary)]/30 bg-[var(--bg-surface)] shadow-xs flex items-start gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center font-bold text-sm">
                AK
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--online)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  Aarav Kapoor
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">Just now</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                Voice note: &quot;Architecture review notes&quot;
              </p>
            </div>
          </div>

          {/* Contact 2: Dev Core Group */}
          <div className="p-2.5 rounded-lg border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-colors flex items-start gap-3 opacity-80">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center font-bold text-sm">
                DG
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--online)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  Dev Core Group
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">12m</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                Rohan: Socket session reconnected cleanly.
              </p>
            </div>
          </div>

          {/* Contact 3: Priya Sharma */}
          <div className="p-2.5 rounded-lg border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-colors flex items-start gap-3 opacity-80">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] flex items-center justify-center font-bold text-sm">
                PS
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--offline)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  Priya Sharma
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">1h</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                Verified the new multi-device session.
              </p>
            </div>
          </div>

          {/* Bottom Security Info Badge */}
          <div className="mt-auto p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-inset)] text-[11px] text-[var(--text-muted)] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
            <span>Dual-Cookie &amp; CSRF protected channel</span>
          </div>

        </div>

        {/* ----------------------------------------------------
            B. RIGHT PANE: ACTIVE CONVERSATION THREAD
           ---------------------------------------------------- */}
        <div className="col-span-1 md:col-span-8 flex flex-col bg-[var(--bg-surface)]">
          
          {/* Active Chat Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center font-bold text-xs">
                AK
              </div>
              <div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Aarav Kapoor
                </h4>
                <p className="text-[10px] text-[var(--online)] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--online)]" />
                  Active across 2 verified devices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono">
              <Radio className="w-3.5 h-3.5 text-[var(--brand-primary)] animate-pulse" />
              <span>Real-Time</span>
            </div>
          </div>

          {/* Conversation Stream Content */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto text-xs">
            
            {/* Incoming Message Bubble */}
            <div className="flex flex-col items-start max-w-[85%] space-y-1">
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] leading-relaxed">
                Welcome to SAMVOX! The core message delivery and device sync feel instantaneous. Notice how cleanly the typography renders without visual distractions.
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-mono pl-1">
                10:42 AM
              </span>
            </div>

            {/* Outgoing Message Bubble */}
            <div className="flex flex-col items-end max-w-[85%] ml-auto space-y-1">
              <div className="p-3 rounded-lg bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] leading-relaxed shadow-xs">
                Exactly. That is the core philosophy: genuine human dialogue (Samvaad) and clear voice expression (Vox) without unnecessary clutter or bloated social feeds.
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] font-mono pr-1">
                <span>10:43 AM</span>
                <CheckCheck className="w-3 h-3 text-[var(--brand-primary)]" />
              </div>
            </div>

            {/* Voice Audio Waveform Note */}
            <div className="flex flex-col items-start max-w-[85%] space-y-1">
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] w-full sm:w-72">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-md bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center">
                    <Mic className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-medium">Voice Note • 0:24</span>
                </div>
                {/* Audio Waveform visualization */}
                <div className="flex items-center gap-1 h-6 px-1" aria-label="Audio waveform graphic">
                  <span className="w-1 h-2 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-4 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-5 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-3 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-6 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-4 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-2 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-5 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-3 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-6 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-4 rounded bg-[var(--brand-accent)]" />
                  <span className="w-1 h-2 rounded bg-[var(--border-strong)]" />
                  <span className="w-1 h-3 rounded bg-[var(--border-strong)]" />
                </div>
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-mono pl-1">
                10:44 AM
              </span>
            </div>

          </div>

          {/* Visual Message Input Simulation */}
          <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
              <span className="flex-1">Type your samvaad...</span>
              <button
                type="button"
                className="w-7 h-7 rounded-md bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center cursor-default"
                aria-label="Send preview message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

// ================= EXPORTS =================
export default ProductPreview;
