import { useState, useId } from "react";
import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";
import { ChangePasswordForm } from "@/features/auth/components/ChangePasswordForm";
import usePageMeta from "@/hooks/usePageMeta";

const FOCUS_EDGE_CLASSES = {
  idle: "from-teal-500/60 via-cyan-400/40 to-indigo-400/50",
  currentPassword: "from-teal-500/80 via-sky-400/60 to-indigo-400/60",
  newPassword: "from-emerald-500 via-teal-400 to-cyan-400",
  confirmPassword: "from-teal-600 via-emerald-500 to-teal-400",
};

const FOCUS_GLOW_CLASSES = {
  idle: "bg-teal-500/12",
  currentPassword: "bg-sky-500/15",
  newPassword: "bg-emerald-500/18",
  confirmPassword: "bg-teal-500/20",
};

export function ChangePasswordPage() {
  const { t } = useTranslation();
  usePageMeta({ title: "Change Password" });
  const uid = useId();
  const [activeField, setActiveField] = useState("idle");

  const waveGradId = `${uid}-acoustic-wave`;

  const handleFocusCapture = (e) => {
    const fieldName = e.target?.name;
    if (fieldName && fieldName in FOCUS_EDGE_CLASSES) {
      setActiveField(fieldName);
    }
  };

  const handleBlurCapture = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setActiveField("idle");
    }
  };

  return (
    <div className="relative w-full min-h-[calc(100dvh-8rem)] flex items-center justify-center px-4 py-4">
      {/* Full-Viewport Ambient Radial Atmospheric Wash (escapes MainLayout padding) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 top-14 -z-0 bg-[radial-gradient(ellipse_at_top_left,rgba(15,118,110,0.11),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(20,184,166,0.15),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.15),transparent_50%)]"
      />

      {/* Full-Viewport Layered Acoustic Sound-Wave Contours (SAMVOX Samvaad + Vox DNA) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 top-14 -z-0 h-[calc(100dvh-3.5rem)] w-full opacity-[0.38] dark:opacity-[0.30]"
      >
        <defs>
          <linearGradient id={waveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--brand-primary, #0f766e)" stopOpacity="0" />
            <stop offset="28%" stopColor="var(--brand-primary, #0f766e)" stopOpacity="0.65" />
            <stop offset="68%" stopColor="var(--brand-accent, #6366f1)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--brand-primary, #14b8a6)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-40 310 C 180 220, 340 420, 560 300 C 780 180, 960 400, 1180 280 C 1300 215, 1390 250, 1480 230"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.5"
        />
        <path
          d="M-40 345 C 200 255, 360 455, 580 335 C 800 215, 980 435, 1200 315 C 1320 250, 1400 285, 1480 265"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.2"
          opacity="0.7"
        />
        <path
          d="M-40 275 C 160 185, 320 385, 540 265 C 760 145, 940 365, 1160 245 C 1280 180, 1380 215, 1480 195"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1"
          opacity="0.5"
        />
        <path
          d="M-40 385 C 220 295, 390 485, 610 370 C 830 255, 1010 470, 1230 350 C 1340 290, 1410 325, 1480 305"
          stroke={`url(#${waveGradId})`}
          strokeWidth="0.9"
          opacity="0.35"
        />
        <path
          d="M-40 235 C 140 155, 300 345, 520 225 C 740 105, 920 325, 1140 205 C 1260 140, 1360 175, 1480 155"
          stroke={`url(#${waveGradId})`}
          strokeWidth="0.8"
          opacity="0.28"
        />
      </svg>

      {/* Floating Frosted-Glass Capsule Card */}
      <div
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
        className="relative z-10 w-full max-w-md"
      >
        {/* Reactive Ambient Aura Behind Card */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-4 rounded-3xl blur-2xl transition-colors duration-500 ${FOCUS_GLOW_CLASSES[activeField]}`}
        />

        <div className="relative overflow-hidden rounded-3xl border border-[var(--border-default)]/80 bg-[var(--bg-surface)]/80 backdrop-blur-xl p-6 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/30 space-y-5">
          {/* Luminous Focus-Reactive Top Edge */}
          <div
            aria-hidden="true"
            className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r transition-all duration-500 ${FOCUS_EDGE_CLASSES[activeField]}`}
          />

          <div className="text-center space-y-1.5 pt-1">
            <div className="w-11 h-11 rounded-2xl bg-[var(--brand-primary)]/10 ring-1 ring-[var(--brand-primary)]/20 text-[var(--brand-primary)] flex items-center justify-center mx-auto mb-2.5 transition-transform duration-300">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {t("auth.changePassword.title")}
            </h1>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-xs mx-auto">
              {t("auth.changePassword.subtitle")}
            </p>
          </div>

          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;
