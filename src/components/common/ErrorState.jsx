import {
  AlertCircle,
  RotateCcw,
  ShieldAlert,
  WifiOff,
  ServerCrash,
  Compass,
  Clock,
  Lock,
  AlertTriangle,
  FileX,
  FileQuestion,
  FileArchive,
} from "lucide-react";
import { Button } from "./Button";
import { HTTP_STATUS } from "@/constants/apiConstants";

// 1. Canonical HTTP Status Configuration with Dedicated Messages, Icons, and Titles
const STATUS_CONFIG = Object.freeze({
  [HTTP_STATUS.BAD_REQUEST]: {
    title: "Invalid Request",
    message: "The server could not understand the request due to invalid syntax or parameters.",
    icon: AlertTriangle,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.UNAUTHORIZED]: {
    title: "Session Expired",
    message: "Your active session has expired or is invalid. Please sign in again.",
    icon: Lock,
    badgeColor: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  [HTTP_STATUS.FORBIDDEN]: {
    title: "Access Restricted",
    message: "You do not have permission to access this resource or channel.",
    icon: ShieldAlert,
    badgeColor: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  [HTTP_STATUS.NOT_FOUND]: {
    title: "Resource Not Found",
    message: "The requested chat, resource, or page does not exist or has been removed.",
    icon: Compass,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.CONFLICT]: {
    title: "Resource Conflict",
    message: "A conflict occurred with the current state of this resource (e.g., already taken).",
    icon: AlertTriangle,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.GONE]: {
    title: "Resource Expired",
    message: "This link or invitation has expired and is no longer available.",
    icon: FileX,
    badgeColor: "bg-neutral-500/10 text-neutral-500 border-neutral-500/20",
  },
  [HTTP_STATUS.PAYLOAD_TOO_LARGE]: {
    title: "File Too Large",
    message: "The uploaded file exceeds the maximum allowed upload size.",
    icon: FileArchive,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE]: {
    title: "Unsupported Format",
    message: "This file format is not supported by SAMVOX.",
    icon: FileQuestion,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: {
    title: "Validation Error",
    message: "Unable to process the request due to semantic validation errors.",
    icon: AlertTriangle,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.TOO_MANY_REQUESTS]: {
    title: "Rate Limit Exceeded",
    message: "You are making requests too quickly. Please pause for a moment.",
    icon: Clock,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: {
    title: "Internal Server Error",
    message: "An internal server error occurred on the SAMVOX server. Please try again later.",
    icon: ServerCrash,
    badgeColor: "bg-[var(--destructive)]/10 text-[var(--destructive)] border-[var(--destructive)]/20",
  },
  [HTTP_STATUS.BAD_GATEWAY]: {
    title: "Bad Gateway",
    message: "The server is temporarily unreachable through the gateway. Please try again shortly.",
    icon: ServerCrash,
    badgeColor: "bg-[var(--destructive)]/10 text-[var(--destructive)] border-[var(--destructive)]/20",
  },
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: {
    title: "Maintenance Mode",
    message: "SAMVOX is currently undergoing scheduled maintenance. Please check back shortly.",
    icon: ServerCrash,
    badgeColor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  [HTTP_STATUS.GATEWAY_TIMEOUT]: {
    title: "Gateway Timeout",
    message: "The gateway server timed out waiting for the upstream server to respond.",
    icon: Clock,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
});

// 2. Dedicated Transport Layer Configuration (No HTTP response received)
const TRANSPORT_CONFIG = Object.freeze({
  CLIENT_OFFLINE: {
    title: "Connection Lost",
    message: "You appear to be offline. Please check your internet connection.",
    icon: WifiOff,
    badgeColor: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  SERVICE_UNREACHABLE: {
    title: "Service Unavailable",
    message: "Unable to reach the SAMVOX service. The backend server may be temporarily down.",
    icon: ServerCrash,
    badgeColor: "bg-[var(--destructive)]/10 text-[var(--destructive)] border-[var(--destructive)]/20",
  },
  REQUEST_TIMEOUT: {
    title: "Request Timed Out",
    message: "The server took too long to respond. Please try again.",
    icon: Clock,
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
});

// Helper: Map string code names directly to status config if status number is missing
const STATUS_BY_CODE = Object.freeze({
  BAD_REQUEST: STATUS_CONFIG[HTTP_STATUS.BAD_REQUEST],
  UNAUTHORIZED: STATUS_CONFIG[HTTP_STATUS.UNAUTHORIZED],
  FORBIDDEN: STATUS_CONFIG[HTTP_STATUS.FORBIDDEN],
  NOT_FOUND: STATUS_CONFIG[HTTP_STATUS.NOT_FOUND],
  CONFLICT: STATUS_CONFIG[HTTP_STATUS.CONFLICT],
  GONE: STATUS_CONFIG[HTTP_STATUS.GONE],
  PAYLOAD_TOO_LARGE: STATUS_CONFIG[HTTP_STATUS.PAYLOAD_TOO_LARGE],
  UNSUPPORTED_MEDIA_TYPE: STATUS_CONFIG[HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE],
  UNPROCESSABLE_ENTITY: STATUS_CONFIG[HTTP_STATUS.UNPROCESSABLE_ENTITY],
  TOO_MANY_REQUESTS: STATUS_CONFIG[HTTP_STATUS.TOO_MANY_REQUESTS],
  INTERNAL_SERVER_ERROR: STATUS_CONFIG[HTTP_STATUS.INTERNAL_SERVER_ERROR],
  BAD_GATEWAY: STATUS_CONFIG[HTTP_STATUS.BAD_GATEWAY],
  SERVICE_UNAVAILABLE: STATUS_CONFIG[HTTP_STATUS.SERVICE_UNAVAILABLE],
  GATEWAY_TIMEOUT: STATUS_CONFIG[HTTP_STATUS.GATEWAY_TIMEOUT],
});

/**
 * Enterprise ErrorState Component
 * Classification-driven UI with dedicated titles, messages, badges, and Lucide icons.
 *
 * @param {Object} props
 * @param {any} [props.error=null]
 * @param {string} [props.title='Something went wrong']
 * @param {string} [props.message='An unexpected error occurred while loading this view.']
 * @param {() => void} [props.onRetry=null]
 * @param {string} [props.retryLabel='Try Again']
 * @param {string} [props.className='']
 */
export function ErrorState({
  error = null,
  title = "Something went wrong",
  message = "An unexpected error occurred while loading this view.",
  onRetry = null,
  retryLabel = "Try Again",
  className = "",
}) {
  const status = error?.status;
  const code = error?.code;

  // Resolve config: Transport first -> Status code number -> String code name
  const matchedConfig =
    (code && TRANSPORT_CONFIG[code]) ||
    (status && STATUS_CONFIG[status]) ||
    (code && STATUS_BY_CODE[code]) ||
    null;

  const IconComponent = matchedConfig?.icon || AlertCircle;
  const badgeColor =
    matchedConfig?.badgeColor ||
    "bg-[var(--destructive)]/10 text-[var(--destructive)] border-[var(--destructive)]/20";

  const dynamicTitle =
    matchedConfig?.title ||
    (status ? `Error ${status}` : code ? `Error: ${code}` : title);

  const rawMessage = typeof error === "string" ? error : error?.message;
  const isRawJsException =
    error instanceof TypeError ||
    error instanceof SyntaxError ||
    error instanceof ReferenceError ||
    error instanceof RangeError ||
    (typeof rawMessage === "string" &&
      /(\/src\/|\.jsx?\b|is not iterable|is not a function|Cannot read propert|Cannot set propert|is not defined|Failed to fetch dynamically imported module|Unexpected token)/i.test(
        rawMessage
      ));

  const safeErrorMessage =
    rawMessage && !isRawJsException && (typeof error === "string" || error?._isParsedApiError)
      ? rawMessage
      : null;

  const dynamicMessage =
    safeErrorMessage ||
    matchedConfig?.message ||
    message;

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center p-8 text-center select-none ${className}`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border shadow-xs mb-4 ${badgeColor}`}
      >
        <IconComponent className="h-7 w-7" aria-hidden="true" />
      </div>

      <h3 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
        {dynamicTitle}
      </h3>

      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
        {dynamicMessage}
      </p>

      {error?.requestId && (
        <span className="mt-2 text-[10px] font-mono text-[var(--text-muted)] opacity-70">
          Ref ID: {error.requestId}
        </span>
      )}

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