import { useState, useId } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Accessible Accordion component styled with SAMVOX design tokens.
 * @param {Object} props
 * @param {Array<{ id: string, title: string, content: React.ReactNode }>} props.items
 * @param {string | null} [props.defaultOpenId=null]
 * @param {boolean} [props.allowMultiple=false]
 * @param {string} [props.className=""]
 */
export function Accordion({
  items = [],
  defaultOpenId = null,
  allowMultiple = false,
  className = "",
}) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState(() =>
    defaultOpenId ? [defaultOpenId] : []
  );

  const toggle = (id) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div
      className={`divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] ${className}`}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const buttonId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id} className="px-5 sm:px-6">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded cursor-pointer"
              >
                <span>{item.title}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[var(--brand-primary)]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pb-5 text-sm text-[var(--text-secondary)] leading-relaxed"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
