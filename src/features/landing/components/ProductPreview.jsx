import { useTranslation } from "react-i18next";
import { CheckCheck, Mic, Send } from "lucide-react";
import { LogoMark } from "@/components/common/Logo";

const VOICE_BAR_HEIGHTS = [10, 18, 12, 24, 16, 26, 14, 22, 18, 12, 20, 14];

/**
 * ProductPreview
 * Illustrative workspace mockup demonstrating the SAMVOX messaging interface with subtle CSS audio motion.
 */
function ProductPreview() {
  const { t } = useTranslation();

  return (
    <div
      id="overview"
      className="relative w-full max-w-5xl 2xl:max-w-6xl mx-auto rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-lg overflow-hidden text-[var(--text-primary)]"
    >
      {/* Window Chrome */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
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
              {t("landing.preview.windowTitle")}
            </span>
          </div>
        </div>

        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
          {t("landing.preview.badge")}
        </span>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[400px]">
        {/* Left: Conversation Sidebar */}
        <div className="hidden md:flex md:col-span-4 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 space-y-2">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t("landing.preview.sidebarTitle")}
          </div>

          <div className="p-2.5 rounded-lg border border-[var(--brand-primary)]/30 bg-[var(--bg-surface)] shadow-xs flex items-start gap-3 transition-colors duration-200">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center font-bold text-xs">
                AK
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--online)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  Aarav Kapoor
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">10:44</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                {t("landing.preview.contact1Snippet")}
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-transparent hover:bg-[var(--bg-surface)]/80 flex items-start gap-3 transition-colors duration-200">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center font-bold text-xs">
                DP
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--online)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  {t("landing.preview.groupTitle")}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">12m</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {t("landing.preview.groupSnippet")}
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-transparent hover:bg-[var(--bg-surface)]/80 flex items-start gap-3 opacity-80 transition-colors duration-200">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] flex items-center justify-center font-bold text-xs">
                PS
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--offline)] border-2 border-[var(--bg-surface)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold truncate text-[var(--text-primary)]">
                  Priya Sharma
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">1h</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {t("landing.preview.contact3Snippet")}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Active Conversation Thread */}
        <div className="col-span-1 md:col-span-8 flex flex-col bg-[var(--bg-surface)]">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center font-bold text-xs">
                AK
              </div>
              <div>
                <h3 className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Aarav Kapoor
                </h3>
                <p className="text-[10px] text-[var(--online)] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--online)] animate-pulse" />
                  {t("chat.header.online")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 space-y-3.5 text-xs">
            {/* Incoming */}
            <div className="flex flex-col items-start max-w-[82%] space-y-1">
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] leading-relaxed">
                {t("landing.preview.incomingMsg")}
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-mono pl-1">
                10:42 AM
              </span>
            </div>

            {/* Outgoing */}
            <div className="flex flex-col items-end max-w-[82%] ml-auto space-y-1">
              <div className="p-3 rounded-lg bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] leading-relaxed shadow-xs">
                {t("landing.preview.outgoingMsg")}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] font-mono pr-1">
                <span>10:43 AM</span>
                <CheckCheck className="w-3 h-3 text-[var(--brand-primary)]" aria-hidden="true" />
              </div>
            </div>

            {/* Voice Note with Smooth CSS Waveform */}
            <div className="flex flex-col items-start max-w-[82%] space-y-1">
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] w-full sm:w-64">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-md bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center">
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-medium">
                    {t("landing.preview.voiceNoteLabel")}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1 h-7 px-1"
                  role="img"
                  aria-label={t("landing.preview.waveformAria")}
                >
                  {VOICE_BAR_HEIGHTS.map((height, idx) => (
                    <span
                      key={idx}
                      style={{
                        height: `${height}px`,
                        animationDelay: `${idx * 90}ms`,
                      }}
                      className="flex-1 rounded-full bg-[var(--brand-primary)]/75 animate-samvox-eq"
                    />
                  ))}
                </div>
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-mono pl-1">
                10:44 AM
              </span>
            </div>
          </div>

          {/* Illustrative Message Composer */}
          <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50">
            <div
              aria-hidden="true"
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]"
            >
              <span className="flex-1">{t("chat.input.placeholder")}</span>
              <span className="w-7 h-7 rounded-md bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center">
                <Send className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPreview;
