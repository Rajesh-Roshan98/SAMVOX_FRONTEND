/**
 * Slide-Over Contact Profile & Moderation Drawer
 * Fetches sanitized public profile (GET /users/:id) and mutual groups (GET /users/:id/mutual-groups),
 * and provides Mute, Block, and Report actions.
 */

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Users,
  UserPlus,
  UserMinus,
  Calendar,
  BellOff,
  Bell,
  Ban,
  Flag,
  MessageSquare,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { Button } from "@/components/common/Button";
import { Skeleton } from "@/components/common/Skeleton";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Modal } from "@/components/common/Modal";
import { TextArea } from "@/components/common/TextArea";
import { userApi } from "../api/userApi";
import { useUserSearch } from "../hooks/useUserSearch";
import { queryKeys } from "@/constants/queryKeys";
import defaultCoverImg from "@/assets/images/default-cover.svg";
import { authStore } from "@/features/auth/store/authStore";
import { formatDate, formatRelativeTime } from "@/utils/dateUtils";

const REPORT_REASONS = [
  "Spam or unwanted messages",
  "Harassment or abusive behavior",
  "Impersonation or fake account",
  "Inappropriate or explicit content",
  "Other",
];

export function UserProfileDrawer({
  userId,
  isOpen,
  onClose,
  isBlocked: isBlockedProp = false,
  isMuted: isMutedProp = false,
  onMessageClick,
}) {
  const queryClient = useQueryClient();
  const currentUser = authStore((state) => state.user);
  const setUser = authStore((state) => state.setUser);
  const [confirmAction, setConfirmAction] = useState(null); // "block" | "unblock" | null
  const [optimisticMuted, setOptimisticMuted] = useState(null);

  const isBlockedInStore = Array.isArray(currentUser?.blockedUsers)
    ? currentUser.blockedUsers.some(
        (entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) === userId
      )
    : false;
  const isBlocked = Boolean(isBlockedProp || isBlockedInStore);

  const isMutedInStore = Array.isArray(currentUser?.mutedUsers)
    ? currentUser.mutedUsers.some(
        (entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) === userId
      )
    : false;
  const isMuted = optimisticMuted !== null ? optimisticMuted : Boolean(isMutedProp || isMutedInStore);

  const handleMuteToggle = async () => {
    const nextMuted = !isMuted;
    setOptimisticMuted(nextMuted);
    try {
      if (nextMuted) {
        await muteUser(userId);
      } else {
        await unmuteUser(userId);
      }
      if (currentUser && setUser) {
        const existing = Array.isArray(currentUser.mutedUsers) ? currentUser.mutedUsers : [];
        const updatedMuted = nextMuted
          ? [...new Set([...existing, userId])]
          : existing.filter((entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) !== userId);
        setUser({ ...currentUser, mutedUsers: updatedMuted });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
    } catch {
      setOptimisticMuted(null);
    }
  };
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");

  const {
    blockUser,
    isBlocking,
    unblockUser,
    isUnblocking,
    muteUser,
    unmuteUser,
    addContact,
    removeContact,
    isAddingContact,
    isRemovingContact,
    reportUser,
    isReporting,
  } = useUserSearch("", { enabled: false });

  // 1. Public Profile Query
  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: [...queryKeys.users.all(), "detail", userId],
    queryFn: () => userApi.getPublicProfile(userId),
    enabled: isOpen && Boolean(userId),
    staleTime: 1000 * 60,
  });

  // 2. Mutual Groups Query
  const { data: mutualGroupsData, isLoading: isLoadingGroups } = useQuery({
    queryKey: queryKeys.users.mutualGroups(userId),
    queryFn: () => userApi.getMutualGroups(userId, { limit: 10 }),
    enabled: isOpen && Boolean(userId),
    staleTime: 1000 * 60,
  });

  if (!isOpen) return null;

  const mutualGroups = Array.isArray(mutualGroupsData)
    ? mutualGroupsData
    : mutualGroupsData?.groups || [];

  const handleConfirmBlockToggle = async () => {
    const action = confirmAction;
    setConfirmAction(null);
    if (action === "block") {
      await blockUser(userId);
      if (currentUser && setUser) {
        const existing = Array.isArray(currentUser.blockedUsers) ? currentUser.blockedUsers : [];
        const alreadyExists = existing.some(
          (entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) === userId
        );
        if (!alreadyExists) {
          setUser({
            ...currentUser,
            blockedUsers: [
              ...existing,
              profile
                ? { id: userId, name: profile.name, username: profile.username, avatar: profile.avatar }
                : userId,
            ],
          });
        }
      }
    } else if (action === "unblock") {
      await unblockUser(userId);
      if (currentUser && setUser && Array.isArray(currentUser.blockedUsers)) {
        setUser({
          ...currentUser,
          blockedUsers: currentUser.blockedUsers.filter(
            (entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) !== userId
          ),
        });
      }
    }
    queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    await reportUser({
      userId,
      reason: reportReason,
      details: reportDetails.trim(),
    });
    setShowReportModal(false);
    setReportDetails("");
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-label="Contact information"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-sm 2xl:max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-default)] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border-default)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Contact Info
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact info"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {isLoadingProfile ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="flex flex-col items-center gap-2">
                <Skeleton className="h-20 w-20 rounded-full" />
                <Skeleton className="h-5 w-40 rounded-md" />
                <Skeleton className="h-4 w-28 rounded-md" />
              </div>
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : profile ? (
            <>
              {/* Cover & Avatar Header */}
              <div className="relative">
                <div className="h-24 w-full rounded-xl overflow-hidden bg-gradient-to-r from-[var(--brand-primary)]/25 to-[var(--brand-primary)]/10 border border-[var(--border-subtle)]">
                  <img
                    src={profile.coverImage || defaultCoverImg}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col items-center -mt-10 text-center">
                  <div className="relative rounded-full ring-4 ring-[var(--bg-surface)]">
                    <Avatar
                      size="xl"
                      src={profile.avatar}
                      name={profile.name || profile.username}
                    />
                    <span className="absolute bottom-1 right-1 ring-2 ring-[var(--bg-surface)] rounded-full">
                      <OnlineStatus
                        status={profile.isOnline ? profile.presenceStatus || "online" : "offline"}
                        size="md"
                      />
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-base font-bold text-[var(--text-primary)]">
                    {profile.name}
                  </h4>
                  {profile.username && (
                    <p className="text-xs text-[var(--text-muted)]">
                      @{profile.username}
                    </p>
                  )}

                  <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                    {profile.isOnline
                      ? profile.statusMessage || "Online"
                      : profile.lastSeen
                      ? `Last seen ${formatRelativeTime(profile.lastSeen)}`
                      : "Offline"}
                  </p>
                </div>
              </div>

              {/* Quick Direct Message Button */}
              {onMessageClick && (
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  leftIcon={<MessageSquare className="w-4 h-4" />}
                  onClick={() => {
                    onMessageClick(profile);
                    onClose();
                  }}
                >
                  Send Message
                </Button>
              )}

              {/* About / Bio */}
              <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/50 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  About
                </p>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {profile.bio || "No bio added yet."}
                </p>
                {profile.joinedAt && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Joined {formatDate(profile.joinedAt)}</span>
                  </div>
                )}
              </div>

              {/* Mutual Groups */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Mutual Groups ({profile.stats?.mutualGroupsCount ?? mutualGroups.length})
                  </p>
                </div>

                {isLoadingGroups ? (
                  <Skeleton className="h-12 w-full rounded-xl" />
                ) : mutualGroups.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] px-1">
                    No mutual groups in common.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {mutualGroups.map((group) => (
                      <div
                        key={group.id || group._id}
                        className="flex items-center gap-2.5 p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                      >
                        <Avatar
                          size="sm"
                          src={group.avatar}
                          name={group.name || "Group"}
                        />
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {group.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Safety & Moderation Actions */}
              <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
                {!isBlocked && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full justify-start text-xs"
                    disabled={isAddingContact || isRemovingContact}
                    leftIcon={
                      profile.isContact ? (
                        <UserMinus className="w-4 h-4 text-[var(--text-muted)]" />
                      ) : (
                        <UserPlus className="w-4 h-4 text-[var(--brand-primary)]" />
                      )
                    }
                    onClick={async () => {
                      if (profile.isContact) await removeContact(userId);
                      else await addContact(userId);
                    }}
                  >
                    {profile.isContact ? "Remove Contact" : "Add to Contacts"}
                  </Button>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start text-xs"
                  leftIcon={
                    isMuted ? (
                      <Bell className="w-4 h-4 text-[var(--brand-primary)]" />
                    ) : (
                      <BellOff className="w-4 h-4 text-[var(--text-muted)]" />
                    )
                  }
                  onClick={handleMuteToggle}
                >
                  {isMuted ? "Unmute Notifications" : "Mute Notifications"}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start text-xs text-rose-500 hover:bg-rose-500/10"
                  leftIcon={<Ban className="w-4 h-4" />}
                  onClick={() => setConfirmAction(isBlocked ? "unblock" : "block")}
                >
                  {isBlocked ? `Unblock ${profile.name}` : `Block ${profile.name}`}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start text-xs text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                  leftIcon={<Flag className="w-4 h-4" />}
                  onClick={() => setShowReportModal(true)}
                >
                  Report {profile.name}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)] text-center py-8">
              Unable to load contact profile.
            </p>
          )}
        </div>
      </aside>

      {/* Block / Unblock Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        title={confirmAction === "block" ? "Block Contact?" : "Unblock Contact?"}
        message={
          confirmAction === "block"
            ? `Block ${profile?.name || "this user"}? They won't be able to message you or see your online status.`
            : `Unblock ${profile?.name || "this user"}? They will be able to message you again.`
        }
        confirmLabel={confirmAction === "block" ? "Block" : "Unblock"}
        cancelLabel="Cancel"
        variant={confirmAction === "block" ? "danger" : "primary"}
        isLoading={isBlocking || isUnblocking}
        onConfirm={handleConfirmBlockToggle}
        onClose={() => setConfirmAction(null)}
      />

      {/* Report User Modal */}
      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title={`Report ${profile?.name || "User"}`}
        size="sm"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-primary)]">
              Reason
            </label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <TextArea
            label="Additional Details (Optional)"
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Provide any extra context..."
            rows={3}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowReportModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isReporting}
            >
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default UserProfileDrawer;