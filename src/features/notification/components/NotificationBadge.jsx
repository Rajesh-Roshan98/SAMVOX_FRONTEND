/**
 * Notification Unread Counter Badge
 * Displays live unread notification count with a 99+ overflow cap.
 */

import { cn } from "@/utils/cn";

export function NotificationBadge({ count = 0, className }) {
  const numericCount = Number(count) || 0;
  if (numericCount <= 0) return null;

  const displayCount = numericCount > 99 ? "99+" : String(numericCount);

  return (
    <span
      aria-label={`${numericCount} unread notifications`}
      className={cn(
        "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-none bg-rose-500 text-white shadow-2xs select-none",
        className
      )}
    >
      {displayCount}
    </span>
  );
}

export default NotificationBadge;