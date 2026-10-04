import { useEffect, useRef } from "react";
import { Spinner } from "./Spinner";

/**
 * @param {Object} props
 * @param {() => void} props.onIntersect
 * @param {boolean} [props.hasNextPage=false]
 * @param {boolean} [props.isFetchingNextPage=false]
 * @param {number} [props.threshold=0.5]
 * @param {string} [props.rootMargin="100px"]
 * @param {string} [props.className='']
 */
export function InfiniteScrollLoader({
  onIntersect,
  hasNextPage = false,
  isFetchingNextPage = false,
  threshold = 0.5,
  rootMargin = "100px",
  className = "",
}) {
  const triggerRef = useRef(null);

  useEffect(() => {
    const target = triggerRef.current;
    if (!target || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) {
          onIntersect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [onIntersect, hasNextPage, isFetchingNextPage, threshold, rootMargin]);

  if (!hasNextPage && !isFetchingNextPage) return null;

  return (
    <div
      ref={triggerRef}
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center p-3 select-none ${className}`}
    >
      {isFetchingNextPage ? (
        <div className="flex items-center gap-2">
          <Spinner size="sm" variant="subtle" />
          <span className="text-xs text-[var(--text-muted)] font-medium">
            Fetching older messages...
          </span>
        </div>
      ) : (
        <div className="h-4 w-full" />
      )}
    </div>
  );
}

export default InfiniteScrollLoader;