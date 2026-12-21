import { useState, useRef, useEffect } from "react";

const PLACEMENTS = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-1.5",
  "top-start": "bottom-full left-0 mb-1.5",
  "top-end": "bottom-full right-0 mb-1.5",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-1.5",
  left: "right-full top-1/2 -translate-y-1/2 mr-1.5",
  right: "left-full top-1/2 -translate-y-1/2 ml-1.5",
};

/**
 * @param {Object} props
 * @param {React.ReactNode} props.content
 * @param {React.ReactElement} props.children
 * @param {'top' | 'bottom' | 'left' | 'right'} [props.placement='top']
 * @param {number} [props.delay=200]
 * @param {string} [props.className='']
 */
export function Tooltip({
  content,
  children,
  placement = "top",
  delay = 200,
  className = "",
}) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef(null);

  const showTooltip = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  if (!content) return children;

  const placementClass = PLACEMENTS[placement] || PLACEMENTS.top;

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={`absolute z-50 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-1 text-[11px] font-medium text-[var(--bg-app)] shadow-md transition-opacity pointer-events-none ${placementClass} ${className}`}
        >
          {content}
        </div>
      )}
    </div>
  );
}

export default Tooltip;