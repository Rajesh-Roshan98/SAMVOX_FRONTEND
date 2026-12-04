import { useState } from "react";
import { OnlineStatus } from "./OnlineStatus";

const SIZES = {
  xs: {
    box: "h-6 w-6 text-[10px]",
    badge: "sm",
    offset: "-bottom-0.5 -right-0.5",
  },
  sm: {
    box: "h-8 w-8 text-xs",
    badge: "sm",
    offset: "-bottom-0.5 -right-0.5",
  },
  md: {
    box: "h-10 w-10 text-sm",
    badge: "md",
    offset: "bottom-0 right-0",
  },
  lg: {
    box: "h-12 w-12 text-base",
    badge: "lg",
    offset: "bottom-0 right-0",
  },
  xl: {
    box: "h-16 w-16 text-lg",
    badge: "lg",
    offset: "bottom-0.5 right-0.5",
  },
};

const BACKGROUND_PALETTE = [
  "bg-indigo-600 text-white",
  "bg-emerald-600 text-white",
  "bg-rose-600 text-white",
  "bg-amber-600 text-white",
  "bg-cyan-600 text-white",
  "bg-violet-600 text-white",
  "bg-teal-600 text-white",
];

function getDeterministicColor(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % BACKGROUND_PALETTE.length;
  return BACKGROUND_PALETTE[index];
}

function getInitials(name = "") {
  if (!name.trim()) return "?";
  const segments = name.trim().split(/\s+/);
  if (segments.length === 1) {
    return segments[0].substring(0, 2).toUpperCase();
  }
  return (segments[0][0] + segments[segments.length - 1][0]).toUpperCase();
}

/**
 * @param {Object} props
 * @param {string} [props.src=""] - Image source URL
 * @param {string} [props.alt=""] - Alternative text for screen readers
 * @param {string} [props.name=""] - Name used for fallback initials and color hashing
 * @param {'xs' | 'sm' | 'md' | 'lg' | 'xl'} [props.size='md'] - Dimensions token
 * @param {'online' | 'offline' | 'away' | 'busy' | null} [props.status=null] - Presence indicator
 * @param {boolean} [props.isGroup=false] - Display hash icon instead of initials
 * @param {string} [props.className=""] - Additional container styling classes
 * @param {(() => void) | null} [props.onClick=null] - Interactive click handler
 */
export function Avatar({
  src = "",
  alt = "",
  name = "",
  size = "md",
  status = null,
  isGroup = false,
  className = "",
  onClick = null,
}) {
  const [imageError, setImageError] = useState(false);
  const sizeConfig = SIZES[size] || SIZES.md;
  const initials = getInitials(name || alt);
  const fallbackBg = getDeterministicColor(name || alt);

  const isClickable = typeof onClick === "function";

  return (
    <div
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? "button" : "img"}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={alt || name || "Avatar"}
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-visible rounded-full ${
        isClickable ? "cursor-pointer transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" : ""
      } ${className}`}
    >
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] ${sizeConfig.box}`}
      >
        {src && !imageError ? (
          <img
            key={src}
            src={src}
            alt={alt || name}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center font-bold tracking-wider ${fallbackBg}`}
          >
            {isGroup ? "#" : initials}
          </div>
        )}
      </div>

      {status && (
        <div className={`absolute z-10 ${sizeConfig.offset}`}>
          <OnlineStatus status={status} size={sizeConfig.badge} />
        </div>
      )}
    </div>
  );
}

export default Avatar;