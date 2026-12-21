import { forwardRef } from "react";
import { Spinner } from "./Spinner";
import { cn } from "@/utils/cn";

const VARIANTS = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-primary)] border-transparent shadow-xs active:scale-[0.98]",
  secondary:
    "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] focus-visible:ring-[var(--border-default)] border-[var(--border-default)] shadow-xs active:scale-[0.98]",
  outline:
    "bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] focus-visible:ring-[var(--border-default)] border-[var(--border-default)] active:scale-[0.98]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] focus-visible:ring-[var(--brand-primary)] border-transparent",
  destructive:
    "bg-[var(--destructive)] text-white hover:opacity-90 focus-visible:ring-[var(--destructive)] border-transparent shadow-xs active:scale-[0.98]",
};

const SIZES = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-6 text-base gap-2.5 rounded-xl",
  icon: "h-10 w-10 p-0 rounded-lg justify-center",
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {'button' | 'submit' | 'reset'} [props.type='button']
 * @param {'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'} [props.variant='primary']
 * @param {'sm' | 'md' | 'lg' | 'icon'} [props.size='md']
 * @param {boolean} [props.isLoading=false]
 * @param {boolean} [props.disabled=false]
 * @param {React.ReactNode} [props.leftIcon=null]
 * @param {React.ReactNode} [props.rightIcon=null]
 * @param {string} [props.className='']
 */
export const Button = forwardRef(function Button(
  {
    children,
    type = "button",
    variant = "primary",
    size = "md",
    isLoading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    className = "",
    ...props
  },
  ref
) {
  const isActionDisabled = disabled || isLoading;
  const variantStyles = VARIANTS[variant] || VARIANTS.primary;
  const sizeStyles = SIZES[size] || SIZES.md;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isActionDisabled}
      aria-busy={isLoading}
      aria-disabled={isActionDisabled}
      className={cn(
        "inline-flex items-center justify-center font-medium border select-none transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variantStyles,
        sizeStyles,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Spinner
            size={size === "lg" ? "md" : "sm"}
            variant={variant === "primary" || variant === "destructive" ? "white" : "current"}
          />
          {size !== "icon" && <span className="opacity-80">{children}</span>}
        </>
      ) : (
        <>
          {leftIcon && <span className="shrink-0 leading-none">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="shrink-0 leading-none">{rightIcon}</span>}
        </>
      )}
    </button>
  );
});

Button.displayName = "Button";

export default Button;