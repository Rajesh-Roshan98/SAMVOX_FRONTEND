/**
 * Inbox Loading Skeleton
 * Renders pulsing conversation row placeholders to prevent layout shift during initial fetch.
 */

import { Skeleton } from "@/components/common/Skeleton";

export function ChatSkeleton({ count = 7 }) {
  return (
    <div className="space-y-1.5 px-2 py-1" aria-busy="true" aria-label="Loading conversations">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
        >
          <Skeleton className="h-11 w-11 rounded-full shrink-0" />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-28 rounded-md" />
              <Skeleton className="h-2.5 w-10 rounded-md" />
            </div>
            <Skeleton className="h-3 w-44 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default ChatSkeleton;