import { useTranslation } from "react-i18next";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { AlertTriangle } from "lucide-react";

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {() => void} props.onConfirm
 * @param {string} [props.title='Are you sure?']
 * @param {string} [props.message='This action cannot be undone.']
 * @param {string} [props.confirmLabel='Confirm']
 * @param {string} [props.cancelLabel='Cancel']
 * @param {boolean} [props.isDestructive=false]
 * @param {boolean} [props.isLoading=false]
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  isDestructive = false,
  isLoading = false,
}) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t("common.confirmTitle");
  const resolvedMessage = message ?? t("common.confirmTitle");
  const resolvedConfirm = confirmLabel ?? t("common.confirm");
  const resolvedCancel = cancelLabel ?? t("common.cancel");
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-sm" showClose={!isLoading}>
      <div className="flex flex-col items-center text-center">
        {isDestructive && (
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--destructive)]/10 text-[var(--destructive)]">
            <AlertTriangle className="h-5 w-5" />
          </div>
        )}

        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {resolvedTitle}
        </h3>

        <p className="mt-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
          {resolvedMessage}
        </p>

        <div className="mt-5 flex w-full items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            {resolvedCancel}
          </Button>

          <Button
            type="button"
            variant={isDestructive ? "destructive" : "primary"}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1"
          >
            {resolvedConfirm}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;