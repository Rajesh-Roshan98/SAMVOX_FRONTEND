

const STATUS_CONFIGS = {
  online: {
    label: "Online",
    color: "bg-emerald-500",
    ping: true,
  },
  offline: {
    label: "Offline",
    color: "bg-neutral-400 dark:bg-neutral-600",
    ping: false,
  },
  away: {
    label: "Away",
    color: "bg-amber-500",
    ping: false,
  },
  busy: {
    label: "Do not disturb",
    color: "bg-rose-500",
    ping: false,
  },
};

const SIZES = {
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3.5 w-3.5",
};

/**
 * @param {Object} props
 * @param {'online' | 'offline' | 'away' | 'busy'} [props.status='offline']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {boolean} [props.showLabel=false]
 * @param {string} [props.className='']
 */
export function OnlineStatus({
  status = "offline",
  size = "md",
  showLabel = false,
  ring = true,
  className = "",
}) {
  const currentStatus = STATUS_CONFIGS[status] || STATUS_CONFIGS.offline;
  const sizeClasses = SIZES[size] || SIZES.md;

  return (
    <div
      role="status"
      aria-label={`Status: ${currentStatus.label}`}
      className={`inline-flex items-center gap-1.5 select-none ${className}`}
    >
      <span className="relative flex shrink-0 items-center justify-center">
        {currentStatus.ping && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${currentStatus.color}`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full ${ring ? "ring-2 ring-[var(--bg-surface)]" : ""} ${sizeClasses} ${currentStatus.color}`}
        />
      </span>

      {showLabel && (
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {currentStatus.label}
        </span>
      )}
    </div>
  );
}

export default OnlineStatus;