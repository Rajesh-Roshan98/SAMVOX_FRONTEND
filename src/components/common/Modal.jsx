import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} [props.title='']
 * @param {string} [props.description='']
 * @param {React.ReactNode} props.children
 * @param {string} [props.maxWidth='max-w-md']
 * @param {boolean} [props.showClose=true]
 * @param {string} [props.className='']
 */
export function Modal({
  isOpen,
  onClose,
  title = "",
  description = "",
  children,
  maxWidth = "max-w-md",
  showClose = true,
  className = "",
}) {
  const { t } = useTranslation();
  const overlayRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "unset";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
      aria-describedby={description ? "modal-description" : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none"
    >
      <div
        className={`relative w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl transition-all ${maxWidth} ${className}`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex flex-col">
            {title && (
              <h2
                id="modal-title"
                className="text-base font-bold tracking-tight text-[var(--text-primary)]"
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                id="modal-description"
                className="mt-1 text-xs text-[var(--text-muted)]"
              >
                {description}
              </p>
            )}
          </div>

          {showClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t("common.closeDialog")}
              className="rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="text-sm text-[var(--text-primary)] select-text">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default Modal;