/**
 * Delivery & Read Receipt Tick Indicator
 * Maps unified delivery state ("sending" | "failed" | "sent" | "delivered" | "seen")
 * into crisp semantic icons.
 */

import { Clock, Check, CheckCheck, AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

export function SeenStatus({ status = "sent", className = "" }) {
  switch (status) {
    case "sending":
      return (
        <Clock
          className={cn("w-3 h-3 text-current opacity-65 shrink-0", className)}
          aria-label="Sending"
        />
      );
    case "failed":
      return (
        <AlertCircle
          className={cn("w-3.5 h-3.5 text-rose-500 shrink-0", className)}
          aria-label="Failed to send"
        />
      );
    case "seen":
      return (
        <CheckCheck
          className={cn("w-3.5 h-3.5 text-sky-400 shrink-0", className)}
          aria-label="Seen"
        />
      );
    case "delivered":
      return (
        <CheckCheck
          className={cn("w-3.5 h-3.5 text-current opacity-70 shrink-0", className)}
          aria-label="Delivered"
        />
      );
    case "sent":
    default:
      return (
        <Check
          className={cn("w-3.5 h-3.5 text-current opacity-70 shrink-0", className)}
          aria-label="Sent"
        />
      );
  }
}

export default SeenStatus;