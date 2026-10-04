import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "./Button";

/**
 * @param {Object} props
 * @param {string} [props.title='Something went wrong']
 * @param {string} [props.message='An unexpected error occurred while loading this view.']
 * @param {() => void} [props.onRetry=null]
 * @param {string} [props.retryLabel='Try Again']
 * @param {string} [props.className='']
 */
export function ErrorState({
  title = "Something went wrong",
  message = "An unexpected error occurred while loading this view.",
  onRetry = null,
  retryLabel = "Try Again",
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center p-8 text-center select-none ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--destructive)]/10 text-[var(--destructive)] border border-[var(--destructive)]/20 shadow-xs mb-4">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h3 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
        {title}
      </h3>

      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
        {message}
      </p>

      {onRetry && (
        <div className="mt-5">
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export default ErrorState;