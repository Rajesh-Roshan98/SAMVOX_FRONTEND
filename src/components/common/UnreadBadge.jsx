
/**
 * @param {Object} props
 * @param {number} [props.count=0]
 * @param {number} [props.maxCount=99]
 * @param {boolean} [props.isMuted=false]
 * @param {string} [props.className='']
 */
export function UnreadBadge({
  count = 0,
  maxCount = 99,
  isMuted = false,
  className = "",
}) {
  if (count <= 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count;

  return (
    <span
      role="status"
      aria-label={`${count} unread notifications`}
      className={`inline-flex items-center justify-center font-bold leading-none select-none rounded-full px-1.5 py-0.5 text-[11px] min-w-[18px] h-[18px] transition-transform shadow-xs ${
        isMuted
          ? "bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
          : "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
      } ${className}`}
    >
      {displayCount}
    </span>
  );
}

export default UnreadBadge;