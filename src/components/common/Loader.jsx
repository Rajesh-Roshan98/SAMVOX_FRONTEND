import { Spinner } from "./Spinner";

/**
 * @param {Object} props
 * @param {string} [props.message='Loading...']
 * @param {boolean} [props.fullScreen=false]
 * @param {string} [props.className='']
 */
export function Loader({
  message = "Loading...",
  fullScreen = false,
  className = "",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 p-6 select-none ${
        fullScreen
          ? "fixed inset-0 z-50 bg-[var(--bg-app)]/80 backdrop-blur-sm"
          : "h-full w-full min-h-[160px]"
      } ${className}`}
    >
      <Spinner size="lg" variant="primary" />
      {message && (
        <span className="text-xs font-semibold tracking-wide text-[var(--text-muted)] animate-pulse">
          {message}
        </span>
      )}
    </div>
  );
}

export default Loader;