import { useState, useRef, useEffect } from "react";

const ALIGNMENTS = {
  left: "left-0",
  right: "right-0",
};

/**
 * @param {Object} props
 * @param {React.ReactNode} props.trigger
 * @param {Array<{ label?: string, icon?: React.ReactNode, onClick?: () => void, destructive?: boolean, disabled?: boolean, divider?: boolean }>} [props.items=[]]
 * @param {'left' | 'right'} [props.align='right']
 * @param {string} [props.className='']
 * @param {string} [props.contentClassName='']
 */
export function Dropdown({
  trigger,
  items = [],
  align = "right",
  className = "",
  contentClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const alignClass = ALIGNMENTS[align] || ALIGNMENTS.right;

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      <div onClick={() => setIsOpen((prev) => !prev)}>
        {trigger}
      </div>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className={`absolute z-50 mt-1.5 min-w-[160px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-lg focus:outline-none ${alignClass} ${contentClassName}`}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return (
                <div
                  key={`divider-${index}`}
                  className="my-1 border-t border-[var(--border-subtle)]"
                />
              );
            }

            return (
              <button
                key={item.label || index}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled && item.onClick) {
                    item.onClick();
                    setIsOpen(false);
                  }
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  item.destructive
                    ? "text-[var(--destructive)] hover:bg-[var(--destructive)]/10"
                    : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
                } ${item.disabled ? "cursor-not-allowed opacity-40" : ""}`}
              >
                {item.icon && <span className="h-4 w-4 shrink-0">{item.icon}</span>}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;