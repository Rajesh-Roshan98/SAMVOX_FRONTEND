import { useState } from "react";
import { useTranslation } from "react-i18next";
import { 
  Laptop, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Globe, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Trash2 
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { formatRelativeTime } from "@/utils/dateUtils";

/**
 * Resolves semantic icon based on operating system and browser strings.
 */
function getDeviceIcon(os = "", browser = "") {
  const normalizedOs = os.toLowerCase();
  
  if (normalizedOs.includes("ios") || normalizedOs.includes("android")) {
    return Smartphone;
  }
  if (normalizedOs.includes("ipad") || normalizedOs.includes("tablet")) {
    return Tablet;
  }
  if (
    normalizedOs.includes("mac") || 
    normalizedOs.includes("windows") || 
    normalizedOs.includes("linux")
  ) {
    return Laptop;
  }
  if (browser && !browser.toLowerCase().includes("unknown")) {
    return Monitor;
  }
  return Globe;
}

export function DeviceSessionCard({ session, onRevoke, isRevoking = false }) {
  const { t } = useTranslation();
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    id,
    deviceName,
    browser,
    os,
    location,
    isCurrent,
    lastActiveAt,
  } = session;

  const renderDeviceIcon = () => {
    const normalizedOs = (os || "").toLowerCase();
    if (normalizedOs.includes("ios") || normalizedOs.includes("android")) {
      return <Smartphone className="w-5 h-5" />;
    }
    if (normalizedOs.includes("ipad") || normalizedOs.includes("tablet")) {
      return <Tablet className="w-5 h-5" />;
    }
    if (
      normalizedOs.includes("mac") ||
      normalizedOs.includes("windows") ||
      normalizedOs.includes("linux")
    ) {
      return <Laptop className="w-5 h-5" />;
    }
    if (browser && !browser.toLowerCase().includes("unknown")) {
      return <Monitor className="w-5 h-5" />;
    }
    return <Globe className="w-5 h-5" />;
  };

  const handleConfirmRevoke = async () => {
    setShowConfirm(false);
    if (onRevoke) {
      await onRevoke(id, isCurrent);
    }
  };

  // Human-readable title
  const displayTitle = deviceName && deviceName !== "Unknown Device"
    ? deviceName
    : `${browser || "Web Browser"} on ${os || "Unknown OS"}`;

  return (
    <>
      <div 
        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150 ${
          isCurrent 
            ? "border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/5" 
            : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Device Icon Avatar */}
          <div 
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isCurrent 
                ? "bg-[var(--brand-primary)]/15 border-[var(--brand-primary)]/30 text-[var(--brand-primary)]" 
                : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            {renderDeviceIcon()}
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {displayTitle}
              </h4>
              {isCurrent && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t("sessions.currentDevice")}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-[var(--text-muted)]">
              {location && (
                <span className="flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" />
                {isCurrent ? t("dates.activeNow") : formatRelativeTime(lastActiveAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Revoke Action */}
        <div className="ml-3 shrink-0">
          {isCurrent ? (
            <div className="p-1.5 text-[var(--text-muted)] opacity-60" title={t("sessions.currentDevice")}>
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              isLoading={isRevoking}
              onClick={() => setShowConfirm(true)}
              className="text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 h-8 w-8 p-0"
              title={t("sessions.revoke")}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        title={t("sessions.revoke")}
        message={t("sessions.confirmDesc")}
        confirmLabel={t("sessions.revoke")}
        cancelLabel={t("common.cancel")}
        variant="danger"
        isLoading={isRevoking}
        onConfirm={handleConfirmRevoke}
        onClose={() => setShowConfirm(false)}
      />
    </>
  );
}

export default DeviceSessionCard;