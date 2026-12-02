import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { Search, X } from "lucide-react";

/**
 * @param {Object} props
 * @param {string} props.value
 * @param {() => void} props.onChange
 * @param {() => void} props.onClear
 * @param {string} [props.placeholder='Search...']
 * @param {'sm' | 'md'} [props.size='md']
 * @param {string} [props.className='']
 * @param {boolean} [props.disabled=false]
 */
export const SearchInput = forwardRef(function SearchInput(
  {
    value,
    onChange,
    onClear,
    placeholder,
    size = "md",
    className = "",
    disabled = false,
    ...props
  },
  ref
) {
  const { t } = useTranslation();
  const isCompact = size === "sm";
  const resolvedPlaceholder = placeholder ?? t("common.searchPlaceholder");

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      {/* Leading Search Glass */}
      <Search
        className={`absolute left-3 text-[var(--text-muted)] pointer-events-none ${
          isCompact ? "w-3.5 h-3.5" : "w-4 h-4"
        }`}
      />

      <input
        ref={ref}
        type="text"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={resolvedPlaceholder}
        className={`w-full rounded-lg bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-transparent transition-colors focus:bg-[var(--bg-surface)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 disabled:opacity-50 disabled:cursor-not-allowed ${
          isCompact ? "h-8 pl-8 pr-7 text-xs" : "h-10 pl-9 pr-8 text-sm"
        }`}
        {...props}
      />

      {/* Clear Button */}
      {value && !disabled && (
        <button
          type="button"
          onClick={onClear}
          aria-label={t("common.clearSearch")}
          className="absolute right-2.5 p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-primary)]"
        >
          <X className={isCompact ? "w-3 h-3" : "w-3.5 h-3.5"} />
        </button>
      )}
    </div>
  );
});

SearchInput.displayName = "SearchInput";

export default SearchInput;