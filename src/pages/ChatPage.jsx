import { MessageSquare, ShieldCheck, Laptop } from 'lucide-react';

/**
 * ChatPage
 * Authenticated Workspace Shell for SAMVOX.
 * Serves as the primary real-time communications hub.
 * Note: WebSocket connection, message channels, and active thread views connect in Phase 6 & 7.
 */
function ChatPage() {
  return (
    <div className="h-full flex items-center justify-center p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-4 p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center mx-auto">
          <MessageSquare className="w-6 h-6" />
        </div>

        {/* ================= TITLE & OVERVIEW ================= */}
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            SAMVOX Conversation Engine
          </h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Authenticated Workspace Shell. Real-time WebSocket connection and active message channels are scheduled for implementation in Phases 6 &amp; 7.
          </p>
        </div>

        {/* ================= SECURITY & ROUTE AUDIT ================= */}
        <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[11px] text-[var(--text-muted)] space-y-1 text-left font-mono">
          <div className="flex items-center gap-1.5 text-[var(--online)]">
            <span className="w-2 h-2 rounded-full bg-[var(--online)]" />
            <span>Route: /chat (Protected Boundary Active)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <Laptop className="w-3.5 h-3.5" />
            <span>Session: Verified Terminal</span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--brand-primary)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Dual-Cookie Guard: Armed</span>
          </div>
        </div>

      </div>
    </div>
  );
}

// ================= EXPORTS =================
export default ChatPage;
