import { useState } from "react";
import { Laptop, ShieldAlert, LogOut, RefreshCw } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Skeleton } from "@/components/common/Skeleton";
import { DeviceSessionCard } from "./DeviceSessionCard";
import { useSessions } from "../hooks/useSessions";
import { APP_CONSTANTS } from "@/constants/appConstants";

export function SessionListModal({ isOpen, onClose }) {
  const [showRevokeOthersConfirm, setShowRevokeOthersConfirm] = useState(false);
  const [activeRevokingId, setActiveRevokingId] = useState(null);

  const {
    sessions,
    totalActiveSessions,
    isLoadingSessions,
    isRefetchingSessions,
    refetchSessions,
    revokeSession,
    revokeOtherSessions,
    isRevokingOthers,
  } = useSessions();

  const maxSessions = APP_CONSTANTS?.SESSION?.MAX_ACTIVE_SESSIONS || 5;
  const hasOtherSessions = sessions.some((s) => !s.isCurrent);

  const handleRevokeSingle = async (sessionId, isCurrent) => {
    try {
      setActiveRevokingId(sessionId);
      await revokeSession(sessionId, isCurrent);
    } finally {
      setActiveRevokingId(null);
    }
  };

  const handleConfirmRevokeOthers = async () => {
    setShowRevokeOthersConfirm(false);
    await revokeOtherSessions();
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Connected Devices"
        size="lg"
      >
        <div className="space-y-4">
          {/* Top Banner / Summary */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                <Laptop className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  Active Logins ({totalActiveSessions} / {maxSessions})
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Manage all hardware devices with access to your account.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              isLoading={isRefetchingSessions}
              onClick={() => refetchSessions()}
              className="h-8 px-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title="Refresh sessions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefetchingSessions ? "animate-spin" : ""}`} />
            </Button>
          </div>

          {/* Session List Feed */}
          <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
            {isLoadingSessions ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                No active device sessions found.
              </div>
            ) : (
              sessions.map((session) => (
                <DeviceSessionCard
                  key={session.id}
                  session={session}
                  onRevoke={handleRevokeSingle}
                  isRevoking={activeRevokingId === session.id}
                />
              ))
            )}
          </div>

          {/* Bulk Action Footer */}
          {hasOtherSessions && (
            <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between">
              <span className="text-[11px] text-[var(--text-muted)]">
                Lost a device? Disconnect other logins immediately.
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isRevokingOthers}
                onClick={() => setShowRevokeOthersConfirm(true)}
                leftIcon={<LogOut className="w-3.5 h-3.5 text-rose-500" />}
                className="text-rose-500 border-rose-500/20 hover:bg-rose-500/10 text-xs"
              >
                Log Out Others
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* Confirmation Dialog for Bulk Revocation */}
      <ConfirmDialog
        isOpen={showRevokeOthersConfirm}
        title="Log Out All Other Devices?"
        message="This will immediately revoke access from all other phones, tablets, and computers. Your current session will stay active."
        confirmLabel="Log Out Other Devices"
        cancelLabel="Keep Logged In"
        variant="danger"
        isLoading={isRevokingOthers}
        onConfirm={handleConfirmRevokeOthers}
        onClose={() => setShowRevokeOthersConfirm(false)}
      />
    </>
  );
}

export default SessionListModal;