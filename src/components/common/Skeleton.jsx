
const VARIANTS = {
  text: "rounded-md",
  circular: "rounded-full shrink-0",
  rectangular: "rounded-lg",
};

/**
 * @param {Object} props
 * @param {'text' | 'circular' | 'rectangular'} [props.variant='text']
 * @param {string | number} [props.width='100%']
 * @param {string | number} [props.height='1rem']
 * @param {string} [props.className='']
 */
export function Skeleton({
  variant = "text",
  width = "100%",
  height = "1rem",
  className = "",
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.text;

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading content"
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
      }}
      className={`animate-pulse bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] ${variantClass} ${className}`}
    />
  );
}

export default Skeleton;