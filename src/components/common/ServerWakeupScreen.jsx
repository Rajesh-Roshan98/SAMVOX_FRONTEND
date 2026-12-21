import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw, WifiOff, ShieldCheck, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { LogoMark } from "@/components/common/Logo";
import typingWaveSvg from "@/assets/animations/typing-wave.svg";

const getStatusCopy = (elapsedSeconds, isAuthenticated, t) => {
  if (elapsedSeconds < 10) {
    return isAuthenticated
      ? {
          title: t("wakeup.titles.authStart"),
          subtitle: t("wakeup.subtitles.authStart"),
          step: 1,
        }
      : {
          title: t("wakeup.titles.guestStart"),
          subtitle: t("wakeup.subtitles.guestStart"),
          step: 1,
        };
  }

  if (elapsedSeconds < 30) {
    return isAuthenticated
      ? {
          title: t("wakeup.titles.authMid"),
          subtitle: t("wakeup.subtitles.authMid"),
          step: 2,
        }
      : {
          title: t("wakeup.titles.guestMid"),
          subtitle: t("wakeup.subtitles.guestMid"),
          step: 2,
        };
  }

  return isAuthenticated
    ? {
        title: t("wakeup.titles.authLate"),
        subtitle: t("wakeup.subtitles.authLate"),
        step: 2,
      }
    : {
        title: t("wakeup.titles.guestLate"),
        subtitle: t("wakeup.subtitles.guestLate"),
        step: 2,
      };
};

function AcousticBackdrop() {
  const uid = useId();
  const waveGradId = `${uid}-wakeup-wave`;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Ambient radial washes */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[460px] w-[760px] rounded-full bg-[var(--brand-primary)]/14 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-[360px] w-[360px] rounded-full bg-teal-400/12 dark:bg-teal-500/10 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-[340px] w-[340px] rounded-full bg-indigo-400/12 dark:bg-indigo-500/10 blur-3xl" />

      {/* Layered SAMVOX acoustic sound-wave contours */}
      <svg
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.35] dark:opacity-[0.26]"
      >
        <defs>
          <linearGradient id={waveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--brand-primary, #0f766e)" stopOpacity="0" />
            <stop offset="30%" stopColor="var(--brand-primary, #0f766e)" stopOpacity="0.65" />
            <stop offset="70%" stopColor="var(--brand-accent, #6366f1)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--brand-primary, #14b8a6)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40 310 C 180 220, 340 420, 560 300 C 780 180, 960 400, 1180 280 C 1300 215, 1390 250, 1480 230"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.5"
        />
        <path
          d="M-40 350 C 200 260, 360 460, 580 340 C 800 220, 980 440, 1200 320 C 1320 255, 1400 290, 1480 270"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.2"
          opacity="0.65"
        />
        <path
          d="M-40 270 C 160 180, 320 380, 540 260 C 760 140, 940 360, 1160 240 C 1280 175, 1380 210, 1480 190"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1"
          opacity="0.45"
        />
      </svg>
    </div>
  );
}

const CONNECTION_STEPS = [
  { id: 1, labelKey: "wakeup.steps.waking" },
  { id: 2, labelKey: "wakeup.steps.secure" },
  { id: 3, labelKey: "wakeup.steps.ready" },
];

export function ServerWakeupScreen({
  isAuthenticated = false,
  elapsedSeconds = 0,
  isError = false,
  onRetry,
}) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  // Prevent background page scrollbar while wakeup overlay is visible
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frameId = requestAnimationFrame(() => setIsVisible(true));
    return () => {
      cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const copy = getStatusCopy(elapsedSeconds, isAuthenticated, t);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 bg-[var(--bg-app)] text-[var(--text-primary)] transition-opacity duration-200 ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <AcousticBackdrop />

      <div
        className={`relative z-10 w-full max-w-[440px] overflow-hidden rounded-3xl border border-[var(--border-default)]/80 bg-[var(--bg-surface)]/85 backdrop-blur-xl p-7 sm:p-8 shadow-2xl shadow-teal-950/10 dark:shadow-black/45 text-center space-y-6 transition-all duration-300 ease-out ${
          isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-[0.98]"
        }`}
      >
        {/* Luminous Top Accent Edge */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 via-emerald-400 to-indigo-400"
        />

        {/* Brand Emblem with Soft Acoustic Halo */}
        <div className="flex justify-center pt-1">
          {isError ? (
            <div className="w-16 h-16 rounded-2xl bg-[var(--destructive)]/10 text-[var(--destructive)] flex items-center justify-center border border-[var(--destructive)]/20">
              <WifiOff className="w-7 h-7" aria-hidden="true" />
            </div>
          ) : (
            <div className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute h-20 w-20 rounded-full bg-[var(--brand-primary)]/12 animate-ping"
                style={{ animationDuration: "2.8s" }}
              />
              <div className="relative p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
                <LogoMark size={38} />
              </div>
            </div>
          )}
        </div>

        {/* Status Copy */}
        <div className="space-y-1.5">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {isError ? t("wakeup.titles.error") : copy.title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-xs mx-auto">
            {isError ? t("wakeup.subtitles.error") : copy.subtitle}
          </p>
        </div>

        {/* Connection Rail (No Timer) */}
        {!isError ? (
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-center gap-2 text-[11px]">
              {CONNECTION_STEPS.map((s) => {
                const isDone = copy.step > s.id;
                const isActive = copy.step === s.id;
                return (
                  <div
                    key={s.id}
                    className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition-colors ${
                      isDone
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                        : isActive
                          ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border-[var(--brand-primary)]/30 font-medium"
                          : "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-transparent"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    ) : isActive ? (
                      <Loader2 className="w-3 h-3 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" />
                    )}
                    <span>{t(s.labelKey)}</span>
                  </div>
                );
              })}
            </div>

            {/* Smooth Indeterminate Progress Track */}
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden relative">
              <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-indigo-400 animate-pulse" />
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <img src={typingWaveSvg} alt="" className="h-3 w-auto opacity-80" />
                <span>{t("wakeup.autoConnecting")}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                <span>{isAuthenticated ? t("wakeup.encrypted") : t("wakeup.secureConnection")}</span>
              </span>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onRetry}
            className="gap-2 bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{t("wakeup.retry")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default ServerWakeupScreen;
