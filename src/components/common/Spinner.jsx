
const SIZES = {
  xs: "h-3.5 w-3.5 border-2",
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
  xl: "h-12 w-12 border-4",
};

const COLOR_VARIANTS = {
  current: "border-current border-t-transparent",
  primary: "border-[var(--brand-primary)] border-t-transparent",
  subtle: "border-[var(--border-subtle)] border-t-[var(--brand-primary)]",
  white: "border-white/30 border-t-white",
};

/**
 * @param {Object} props
 * @param {'xs' | 'sm' | 'md' | 'lg' | 'xl'} [props.size='md']
 * @param {'current' | 'primary' | 'subtle' | 'white'} [props.variant='primary']
 * @param {string} [props.className='']
 * @param {string} [props.label='Loading...']
 */
export function Spinner({
  size = "md",
  variant = "primary",
  className = "",
  label = "Loading...",
}) {
  const sizeClasses = SIZES[size] || SIZES.md;
  const variantClasses = COLOR_VARIANTS[variant] || COLOR_VARIANTS.primary;

  return (
    <div
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <div
        className={`animate-spin rounded-full transition-colors ${sizeClasses} ${variantClasses}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default Spinner;