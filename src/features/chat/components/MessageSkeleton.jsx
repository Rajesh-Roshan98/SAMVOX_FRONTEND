/**
 * Timeline Loading Skeleton
 * Renders alternating incoming and outgoing pulsing message bubble placeholders.
 */

import { Skeleton } from "@/components/common/Skeleton";

const PLACEHOLDER_ROWS = [
  { isOwn: false, width: "w-56", height: "h-12" },
  { isOwn: false, width: "w-40", height: "h-10" },
  { isOwn: true, width: "w-64", height: "h-14" },
  { isOwn: false, width: "w-52", height: "h-11" },
  { isOwn: true, width: "w-44", height: "h-10" },
  { isOwn: true, width: "w-60", height: "h-16" },
  { isOwn: false, width: "w-48", height: "h-11" },
];

export function MessageSkeleton() {
  return (
    <div
      className="flex flex-col gap-3 p-4"
      aria-busy="true"
      aria-label="Loading message history"
    >
      {PLACEHOLDER_ROWS.map((row, idx) => (
        <div
          key={idx}
          className={`flex items-end gap-2 ${
            row.isOwn ? "justify-end" : "justify-start"
          }`}
        >
          {!row.isOwn && <Skeleton className="h-7 w-7 rounded-full shrink-0" />}
          <Skeleton
            className={`${row.width} ${row.height} rounded-2xl ${
              row.isOwn ? "rounded-br-xs" : "rounded-bl-xs"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export default MessageSkeleton;