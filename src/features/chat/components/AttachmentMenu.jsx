/**
 * WhatsApp/Telegram-style Attachment Popover Menu
 * Strictly exposes categories backed by existing SAMVOX upload endpoints & UI renderers:
 * - Photos & Videos (image/video, max 10 MB per file, up to 10 files)
 * - Document (pdf/doc/docx/ppt/pptx/zip/txt, max 25 MB single / 10 MB bundled)
 * - Audio (mp3/wav/ogg/m4a, max 10 MB per file)
 */

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";
import { ATTACHMENT_CATEGORIES } from "../utils/attachmentCategories";

const ORDERED_CATEGORIES = [
  ATTACHMENT_CATEGORIES.media,
  ATTACHMENT_CATEGORIES.document,
  ATTACHMENT_CATEGORIES.audio,
];

export function AttachmentMenu({ onSelectCategory, onClose, triggerRef }) {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const firstItemRef = useRef(null);

  useEffect(() => {
    firstItemRef.current?.focus();

    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !triggerRef?.current?.contains(event.target)
      ) {
        onClose?.();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        triggerRef?.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, triggerRef]);

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={t("chat.attachMenu.menuAriaLabel")}
      className="absolute bottom-full left-0 mb-2 z-40 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-xl origin-bottom-left animate-samvox-modal-in"
    >
      {ORDERED_CATEGORIES.map((item, idx) => {
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            ref={idx === 0 ? firstItemRef : undefined}
            type="button"
            role="menuitem"
            onClick={() => {
              onSelectCategory?.(item.key);
              onClose?.();
            }}
            className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors hover:bg-[var(--bg-surface-elevated)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <span
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                item.badgeClass
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-[var(--text-primary)] truncate">
                {t(item.labelKey)}
              </span>
              <span className="block text-[10px] text-[var(--text-muted)] truncate">
                {t(item.hintKey)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default AttachmentMenu;