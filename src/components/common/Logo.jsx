import { useId } from "react";
import { APP_CONFIG } from "@/constants/appConstants";

/**
 * SAMVOX Signature Logo Mark (SVG)
 * Concept: "Samvaad + Vox" — An interlocking acoustic S-geometry representing
 * two fluid dialogue paths meeting in harmonic resonance.
 */
function LogoMark({ size = 36, className = '' }) {
  const uid = useId();
  const primaryGradId = `${uid}-grad-primary`;
  const accentGradId = `${uid}-grad-accent`;
  const glowFilterId = `${uid}-node-glow`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Samvaad Teal Stream Gradient */}
        <linearGradient id={primaryGradId} x1="8" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-primary, #0D9488)" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        {/* Resonance Vox Wave Gradient */}
        <linearGradient id={accentGradId} x1="40" y1="12" x2="10" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-accent, #6366F1)" />
          <stop offset="100%" stopColor="var(--brand-primary, #14B8A6)" />
        </linearGradient>

        {/* Soft Depth Shadow for Overlapping Geometry */}
        <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="rgba(0,0,0,0.15)" />
        </filter>
      </defs>

      {/* Background Container Capsule / Pill */}
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="var(--bg-surface-elevated, #F1F5F9)"
        stroke="var(--border-subtle, #E2E8F0)"
        strokeWidth="1.5"
      />

      {/* Upper Acoustic Samvaad Path (Curves into the central bridge) */}
      <path
        d="M 14 18 C 14 12.5, 20.5 10, 27 10 C 33 10, 36.5 13.5, 36.5 17.5 C 36.5 22.5, 29 24, 24 25 C 19 26, 11.5 27.5, 11.5 32.5 C 11.5 37.5, 16 40, 22.5 40 C 29 40, 34.5 36.5, 35 32"
        stroke={`url(#${primaryGradId})`}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crossing Vox Resonance Arc (Creating the dual-voice harmonic intersection) */}
      <path
        d="M 28 15 C 32 17, 34 20, 32 23 C 30 26, 23 27, 18 29 C 14 31, 13 34, 15 37"
        stroke={`url(#${accentGradId})`}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="1 0"
        opacity="0.85"
      />

      {/* Dialogue Node 1: Sender Origin Node */}
      <circle
        cx="14"
        cy="18"
        r="2.75"
        fill="var(--brand-primary, #0D9488)"
        filter={`url(#${glowFilterId})`}
      />

      {/* Dialogue Node 2: Resonance Target Node */}
      <circle
        cx="34"
        cy="32"
        r="2.75"
        fill="var(--brand-accent, #6366F1)"
        filter={`url(#${glowFilterId})`}
      />

      {/* Core Bridge Focal Spark */}
      <circle
        cx="24"
        cy="25"
        r="1.5"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Full SAMVOX Logo (LogoMark + Logotype)
 * Supports horizontal and vertical layouts across navigation, auth, and footer.
 */
function Logo({
  size = 'md', // 'sm' | 'md' | 'lg'
  showSubtitle = false,
  layout = 'horizontal', // 'horizontal' | 'vertical'
  className = '',
}) {
  const sizeMap = {
    sm: { icon: 30, text: 'text-base', sub: 'text-[9px]' },
    md: { icon: 38, text: 'text-lg', sub: 'text-[10px]' },
    lg: { icon: 48, text: 'text-2xl', sub: 'text-xs' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  if (layout === 'vertical') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 group ${className}`}>
        <LogoMark size={currentSize.icon} className="group-hover:scale-105" />
        <div className="flex flex-col items-center">
          <span className={`font-bold tracking-tight text-[var(--text-primary)] font-sans ${currentSize.text} leading-tight`}>
            {APP_CONFIG?.NAME || "SAMVOX"}
          </span>
          {showSubtitle && (
            <span className={`font-semibold tracking-wider uppercase text-[var(--brand-primary)] ${currentSize.sub}`}>
              Samvaad &amp; Voice
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 group ${className}`}>
      <LogoMark size={currentSize.icon} className="group-hover:scale-105" />
      <div className="flex flex-col">
        <span className={`font-bold tracking-tight text-[var(--text-primary)] font-sans ${currentSize.text} leading-tight`}>
          {APP_CONFIG?.NAME || "SAMVOX"}
        </span>
        {showSubtitle && (
          <span className={`font-semibold tracking-wider uppercase text-[var(--brand-primary)] ${currentSize.sub}`}>
            Samvaad &amp; Voice
          </span>
        )}
      </div>
    </div>
  );
}

// ================= EXPORTS =================
export { LogoMark };
export default Logo;
