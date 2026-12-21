import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { X, Download } from "lucide-react";

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} props.src
 * @param {string} [props.alt="Full preview"]
 * @param {string} [props.fileName="attachment"]
 * @param {string} [props.type="image"]
 */
export function MediaViewer({
  isOpen,
  onClose,
  src,
  alt = "Full preview",
  fileName = "attachment",
  type = "image",
}) {
  const { t } = useTranslation();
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

  if (!isOpen || !src) return null;
  const safeSrc = /^(https?:|blob:)/i.test(src) ? src : "#";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between p-4 bg-black/90 select-none backdrop-blur-xs"
    >
      <div className="flex w-full items-center justify-between text-white">
        <span className="text-xs font-medium tracking-wide truncate max-w-[65vw] sm:max-w-md opacity-80">
          {fileName}
        </span>

        <div className="flex items-center gap-2">
          <a
            href={safeSrc}
            download={fileName}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            title={t("common.downloadFile")}
          >
            <Download className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.closeViewer")}
            className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-2 max-h-[85dvh] w-full">
        {type === "video" ? (
          <video
            src={safeSrc}
            controls
            autoPlay
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
          />
        ) : (
          <img
            src={safeSrc}
            alt={alt}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
          />
        )}
      </div>

      <div className="h-6" />
    </div>,
    document.body
  );
}

export default MediaViewer;