import { forwardRef, useEffect, useRef, useImperativeHandle } from "react";

/**
 * @param {Object} props
 * @param {string} [props.label='']
 * @param {string} [props.error='']
 * @param {string} [props.helperText='']
 * @param {string} [props.value='']
 * @param {(e: React.ChangeEvent<HTMLTextAreaElement>) => void} [props.onChange]
 * @param {boolean} [props.autoExpand=true]
 * @param {number} [props.minRows=1]
 * @param {number} [props.maxRows=6]
 * @param {boolean} [props.required=false]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.className='']
 * @param {string} [props.containerClassName='']
 */
export const TextArea = forwardRef(function TextArea(
  {
    label = "",
    error = "",
    helperText = "",
    value = "",
    onChange,
    autoExpand = true,
    minRows = 1,
    maxRows = 6,
    required = false,
    disabled = false,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const internalRef = useRef(null);
  useImperativeHandle(ref, () => internalRef.current);

  const hasError = Boolean(error);

  // Auto-expansion calculation
  useEffect(() => {
    const textarea = internalRef.current;
    if (!autoExpand || !textarea) return;

    // Reset height so scrollHeight recalculates upon character deletion
    textarea.style.height = "auto";

    const lineHeight = 20; // Default line height for text-sm
    const minHeight = minRows * lineHeight + 18;
    const maxHeight = maxRows * lineHeight + 18;

    const calculatedHeight = Math.min(Math.max(textarea.scrollHeight, minHeight), maxHeight);
    textarea.style.height = `${calculatedHeight}px`;

    // Only enable scrollbars when content exceeds maxRows
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [value, autoExpand, minRows, maxRows]);

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] select-none">
          {label}
          {required && <span className="text-[var(--destructive)] ml-0.5">*</span>}
        </label>
      )}

      <textarea
        ref={internalRef}
        value={value}
        onChange={onChange}
        disabled={disabled}
        rows={minRows}
        className={`w-full rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border transition-colors p-2.5 focus:outline-none focus:ring-2 resize-none disabled:bg-[var(--bg-surface-elevated)] disabled:opacity-50 disabled:cursor-not-allowed ${
          hasError
            ? "border-[var(--destructive)] focus:ring-[var(--destructive)]/20 focus:border-[var(--destructive)]"
            : "border-[var(--border-default)] hover:border-[var(--border-subtle)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20"
        } ${className}`}
        {...props}
      />

      {hasError ? (
        <span role="alert" className="text-xs text-[var(--destructive)] font-medium">
          {error}
        </span>
      ) : helperText ? (
        <span className="text-xs text-[var(--text-muted)]">{helperText}</span>
      ) : null}
    </div>
  );
});

TextArea.displayName = "TextArea";

export default TextArea;