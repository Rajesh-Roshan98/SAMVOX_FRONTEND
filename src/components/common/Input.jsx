import { forwardRef, useId } from "react";

/**
 * @param {Object} props
 * @param {string} [props.label='']
 * @param {string} [props.error='']
 * @param {string} [props.helperText='']
 * @param {React.ReactNode} [props.leftIcon=null]
 * @param {React.ReactNode} [props.rightIcon=null]
 * @param {string} [props.id]
 * @param {boolean} [props.required=false]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.className='']
 * @param {string} [props.containerClassName='']
 */
export const Input = forwardRef(function Input(
  {
    label = "",
    error = "",
    helperText = "",
    leftIcon = null,
    rightIcon = null,
    id: customId,
    required = false,
    disabled = false,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = customId || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const hasError = Boolean(error);

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] select-none"
        >
          {label}
          {required && <span className="text-[var(--destructive)] ml-0.5">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-[var(--text-muted)]">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : helperText ? helperId : undefined
          }
          className={`w-full h-10 rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-[var(--bg-surface-elevated)] disabled:opacity-50 disabled:cursor-not-allowed ${
            leftIcon ? "pl-9" : "pl-3.5"
          } ${rightIcon ? "pr-9" : "pr-3.5"} ${
            hasError
              ? "border-[var(--destructive)] focus:ring-[var(--destructive)]/20 focus:border-[var(--destructive)]"
              : "border-[var(--border-default)] hover:border-[var(--border-subtle)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20"
          } ${className}`}
          {...props}
        />

        {rightIcon && (
          <div className="absolute right-3 flex items-center text-[var(--text-muted)]">
            {rightIcon}
          </div>
        )}
      </div>

      {hasError ? (
        <span id={errorId} role="alert" className="text-xs text-[var(--destructive)] font-medium">
          {error}
        </span>
      ) : helperText ? (
        <span id={helperId} className="text-xs text-[var(--text-muted)]">
          {helperText}
        </span>
      ) : null}
    </div>
  );
});

Input.displayName = "Input";

export default Input;