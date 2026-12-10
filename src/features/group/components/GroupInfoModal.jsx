/**
 * Group Community Overview, Roster, Invite Link & Settings Modal
 * Combines group identity, icon upload, Members tab, Invite Link manager, and Settings tab.
 */

import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  Link2,
  Settings,
  Camera,
  Copy,
  RefreshCw,
  Ban,
  Globe,
  Lock,
  Share2,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/common/Modal";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/common/Button";
import { Spinner } from "@/components/common/Spinner";
import { GroupMembers } from "./GroupMembers";
import { GroupSettings } from "./GroupSettings";
import { useGroup } from "../hooks/useGroup";
import { validateFile } from "@/utils/fileHelpers";
import { formatDate } from "@/utils/dateUtils";
import { cn } from "@/utils/cn";

export function GroupInfoModal({ isOpen, onClose, groupId }) {
  const { t } = useTranslation();
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [activeTab, setActiveTab] = useState("members");
  const iconInputRef = useRef(null);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) setActiveTab("members");
  }

  const {
    group,
    isLoading,
    isCreator,
    isAdmin,
    canEditInfo,
    canAddMembers,
    canShareInvite,
    isUpdatingGroup,
    isUpdatingSettings,
    isUploadingIcon,
    isGeneratingInvite,
    isLeavingGroup,
    isDeletingGroup,
    updateGroupInfo,
    uploadGroupIcon,
    updateGroupSettings,
    removeMember,
    promoteAdmin,
    demoteAdmin,
    transferOwnership,
    generateInviteLink,
    revokeInviteLink,
    approveRequest,
    rejectRequest,
    leaveGroup,
    deleteGroup,
  } = useGroup(isOpen ? groupId : null);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !canEditInfo) return;

    const check = validateFile(file, {
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      maxSizeMB: 5,
    });

    if (!check.valid) {
      toast.error("Invalid Icon", { description: check.error });
      return;
    }

    await uploadGroupIcon(file);
    e.target.value = "";
  };

  const inviteCode = group?.inviteCode || null;
  const inviteUrl =
    inviteCode && typeof window !== "undefined"
      ? `${window.location.origin}/join/${inviteCode}`
      : null;
  const [expiresInHours, setExpiresInHours] = useState("168");
  const [maxUses, setMaxUses] = useState("");
  const [confirmInviteAction, setConfirmInviteAction] = useState(null); // "reset" | "revoke" | null
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [nowMs] = useState(() => Date.now());

  const inviteStatus =
    group?.inviteStatus ||
    (inviteCode ? "ACTIVE" : group?.inviteRevokedAt ? "REVOKED" : "NO_INVITE");
  const maxUsesCount = group?.inviteMaxUses ?? null;
  const useCount = group?.inviteUseCount ?? 0;
  const remainingUses =
    group?.inviteRemainingUses ??
    (maxUsesCount ? Math.max(0, maxUsesCount - useCount) : null);

  const expiresMs = group?.inviteCodeExpiresAt
    ? new Date(group.inviteCodeExpiresAt).getTime()
    : null;
  const isExpiringSoon = Boolean(
    inviteCode &&
      expiresMs &&
      expiresMs - nowMs > 0 &&
      expiresMs - nowMs <= 24 * 60 * 60 * 1000
  );
  const isNearlyExhausted = Boolean(
    inviteCode &&
      maxUsesCount &&
      remainingUses !== null &&
      remainingUses > 0 &&
      remainingUses <= Math.max(1, Math.ceil(maxUsesCount * 0.2))
  );

  const handleCopyInvite = async (value = inviteUrl || inviteCode, label = "Invite link") => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      const msg = t("groups.invite.copied", { label, defaultValue: `${label} copied to clipboard` });
      toast.success(msg);
      setLiveAnnouncement(msg);
    } catch {
      const errMsg = t("groups.invite.copyFailed", { label, defaultValue: `Failed to copy ${label.toLowerCase()}` });
      toast.error(errMsg);
      setLiveAnnouncement(errMsg);
    }
  };

  const handleShareInvite = async () => {
    if (!inviteUrl) return;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: group?.name || "SAMVOX Group",
          url: inviteUrl,
        });
        setLiveAnnouncement(t("groups.invite.shared", "Invite link shared"));
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    await handleCopyInvite(inviteUrl, "Invite link");
  };

  const handleGenerateInvite = async () => {
    try {
      await generateInviteLink({
        expiresInHours: expiresInHours ? Number(expiresInHours) : null,
        maxUses: maxUses ? Number(maxUses) : null,
      });
      setLiveAnnouncement(t("groups.invite.generatedAnnouncement", "Group invite link is now active."));
    } catch {
      setLiveAnnouncement(t("groups.invite.generateFailedAnnouncement", "Failed to generate invite link."));
    } finally {
      setConfirmInviteAction(null);
    }
  };

  const handleConfirmRevoke = async () => {
    try {
      await revokeInviteLink();
      setLiveAnnouncement(t("groups.invite.revokedAnnouncement", "Group invite link has been revoked."));
    } catch {
      setLiveAnnouncement(t("groups.invite.revokeFailedAnnouncement", "Failed to revoke invite link."));
    } finally {
      setConfirmInviteAction(null);
    }
  };

  const renderInviteConstraintControls = () => (
    <>
      <select
        value={expiresInHours}
        onChange={(e) => setExpiresInHours(e.target.value)}
        aria-label="Invite expiration"
        className="h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
      >
        <option value="24">Expires in 24h</option>
        <option value="168">Expires in 7 days</option>
        <option value="">Never expires</option>
      </select>
      <select
        value={maxUses}
        onChange={(e) => setMaxUses(e.target.value)}
        aria-label="Invite max uses"
        className="h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
      >
        <option value="">Unlimited uses</option>
        <option value="10">Max 10 uses</option>
        <option value="25">Max 25 uses</option>
        <option value="50">Max 50 uses</option>
        <option value="100">Max 100 uses</option>
      </select>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Group Information"
      size="lg"
    >
      {isLoading || !group ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Group Identity Header */}
          <div className="flex items-start gap-4 p-3.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/40">
            <div className="relative shrink-0">
              <Avatar size="xl" src={group.avatar} name={group.name} />
              {canEditInfo && (
                <>
                  <input
                    ref={iconInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                  <button
                    type="button"
                    disabled={isUploadingIcon}
                    onClick={() => iconInputRef.current?.click()}
                    title="Change group icon"
                    aria-label="Change group icon"
                    className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[var(--brand-primary)] text-white shadow-md hover:opacity-90 transition-opacity"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-[var(--text-primary)] truncate">
                  {group.name}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)]">
                  {group.isPublic ? (
                    <>
                      <Globe className="w-2.5 h-2.5 text-[var(--brand-primary)]" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="w-2.5 h-2.5" />
                      Private
                    </>
                  )}
                </span>
              </div>

              {group.description && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {group.description}
                </p>
              )}

              <p className="text-[11px] text-[var(--text-muted)] pt-0.5">
                {group.members?.length || 0} members
                {group.createdAt ? ` · Created ${formatDate(group.createdAt)}` : ""}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setActiveTab("members")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all",
                activeTab === "members"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Users className="w-3.5 h-3.5" />
              Members ({group.members?.length || 0})
            </button>

            {canShareInvite && (
              <button
                type="button"
                onClick={() => setActiveTab("invite")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all",
                  activeTab === "invite"
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Link2 className="w-3.5 h-3.5" />
                Invite Link
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all",
                activeTab === "settings"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "members" && (
            <GroupMembers
              groupId={group.id || group._id}
              members={group.members || []}
              creatorId={group.creatorId}
              admins={group.admins || []}
              pendingRequests={group.pendingRequests || []}
              maxMembers={group.maxMembers}
              isCreator={isCreator}
              isAdmin={isAdmin}
              canAddMembers={canAddMembers}
              onPromoteAdmin={promoteAdmin}
              onDemoteAdmin={demoteAdmin}
              onRemoveMember={removeMember}
              onTransferOwnership={transferOwnership}
              onApproveRequest={approveRequest}
              onRejectRequest={rejectRequest}
            />
          )}

          {activeTab === "invite" && canShareInvite && (
            <div className="space-y-4 p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <div className="sr-only" aria-live="polite" aria-atomic="true">
                {liveAnnouncement}
              </div>

              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    {t("groups.invite.title", "Group Invite Link")}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {t(
                      "groups.invite.subtitle",
                      "Share this link or code to invite people. Resetting replaces the old link immediately; revoking disables it without affecting current members."
                    )}
                  </p>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0",
                    inviteStatus === "ACTIVE" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
                    inviteStatus === "EXPIRED" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
                    inviteStatus === "EXHAUSTED" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
                    inviteStatus === "REVOKED" && "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
                    inviteStatus === "NO_INVITE" && "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-subtle)]"
                  )}
                >
                  {inviteStatus === "ACTIVE" && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  {(inviteStatus === "EXPIRED" || inviteStatus === "EXHAUSTED") && <Clock className="w-3.5 h-3.5" aria-hidden="true" />}
                  {inviteStatus === "REVOKED" && <XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{t(`groups.invite.status.${inviteStatus}`, inviteStatus.replace("_", " "))}</span>
                </span>
              </div>

              {group?.requireApprovalOnInvite && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] text-xs font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("groups.invite.approvalBadge", "Admin approval is required for people joining via this link.")}</span>
                </div>
              )}

              {(isExpiringSoon || isNearlyExhausted) && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isExpiringSoon
                      ? t("groups.invite.expiringSoonWarning", "This invite link is expiring within 24 hours.")
                      : t("groups.invite.nearlyExhaustedWarning", {
                          remaining: remainingUses,
                          defaultValue: `Only ${remainingUses} invite use(s) remaining.`,
                        })}
                  </span>
                </div>
              )}

              {inviteCode ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <code className="flex-1 min-w-[160px] text-xs font-mono text-[var(--text-primary)] truncate">
                      {inviteUrl}
                    </code>
                    <Button
                      type="button"
                      variant="primary"
                      size="xs"
                      onClick={() => handleCopyInvite(inviteUrl, "Invite link")}
                    >
                      <Copy className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                      {t("groups.invite.copyLink", "Copy Link")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => handleCopyInvite(inviteCode, "Invite code")}
                    >
                      {t("groups.invite.copyCode", "Copy Code")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={handleShareInvite}
                      aria-label={t("groups.invite.shareLink", "Share Link")}
                    >
                      <Share2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                      {t("groups.invite.shareLink", "Share")}
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40">
                    <div>
                      <span className="block text-[var(--text-muted)]">{t("groups.invite.expiresLabel", "Expires")}</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {group?.inviteCodeExpiresAt ? formatDate(group.inviteCodeExpiresAt) : t("groups.invite.never", "Never")}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[var(--text-muted)]">{t("groups.invite.usageLabel", "Usage")}</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {maxUsesCount ? `${useCount} / ${maxUsesCount} (${remainingUses} left)` : `${useCount} / ∞`}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[var(--text-muted)]">{t("groups.invite.createdAtLabel", "Created")}</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {group?.inviteCreatedAt ? formatDate(group.inviteCreatedAt) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[var(--text-muted)]">{t("groups.invite.lastUsedLabel", "Last Used")}</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {group?.inviteLastUsedAt ? formatDate(group.inviteLastUsedAt) : t("groups.invite.notUsedYet", "Not yet")}
                      </span>
                    </div>
                    {group?.inviteCreatedBy?.name && (
                      <div className="col-span-2 sm:col-span-4 pt-1 border-t border-[var(--border-subtle)] text-[var(--text-muted)]">
                        {t("groups.invite.createdByLabel", "Created by")}:{" "}
                        <span className="font-medium text-[var(--text-primary)]">{group.inviteCreatedBy.name}</span>
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-2">
                      {renderInviteConstraintControls()}
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        isLoading={isGeneratingInvite}
                        onClick={() => setConfirmInviteAction("reset")}
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                        {t("groups.invite.resetLink", "Reset Link")}
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="xs"
                        onClick={() => setConfirmInviteAction("revoke")}
                      >
                        <Ban className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                        {t("groups.invite.revokeLink", "Revoke Link")}
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-4 text-center space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">
                    {inviteStatus === "REVOKED"
                      ? t("groups.invite.revokedEmpty", "The previous invite link was revoked. Existing members are unaffected.")
                      : t("groups.invite.noActiveEmpty", "No active invite link has been generated for this group yet.")}
                  </p>
                  {isAdmin && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {renderInviteConstraintControls()}
                      <Button
                        type="button"
                        variant="primary"
                        size="xs"
                        isLoading={isGeneratingInvite}
                        onClick={handleGenerateInvite}
                      >
                        <Link2 className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                        {t("groups.invite.generateLink", "Generate Invite Link")}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <Modal
                isOpen={Boolean(confirmInviteAction)}
                onClose={() => setConfirmInviteAction(null)}
                title={
                  confirmInviteAction === "reset"
                    ? t("groups.invite.confirmResetTitle", "Reset Group Invite Link?")
                    : t("groups.invite.confirmRevokeTitle", "Revoke Group Invite Link?")
                }
                size="sm"
              >
                <div className="space-y-4">
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {confirmInviteAction === "reset"
                      ? t(
                          "groups.invite.confirmResetDesc",
                          "Resetting generates a brand-new invite link and immediately invalidates the old link. Existing members will not be affected."
                        )
                      : t(
                          "groups.invite.confirmRevokeDesc",
                          "Revoking disables the current invite link immediately so nobody can join with it. Existing members will not be affected."
                        )}
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmInviteAction(null)}
                    >
                      {t("common.cancel", "Cancel")}
                    </Button>
                    <Button
                      type="button"
                      variant={confirmInviteAction === "revoke" ? "danger" : "primary"}
                      size="sm"
                      isLoading={isGeneratingInvite}
                      onClick={confirmInviteAction === "reset" ? handleGenerateInvite : handleConfirmRevoke}
                    >
                      {confirmInviteAction === "reset"
                        ? t("groups.invite.confirmResetBtn", "Reset Link")
                        : t("groups.invite.confirmRevokeBtn", "Revoke Link")}
                    </Button>
                  </div>
                </div>
              </Modal>
            </div>
          )}

          {activeTab === "settings" && (
            <GroupSettings
              group={group}
              isCreator={isCreator}
              isAdmin={isAdmin}
              canEditInfo={canEditInfo}
              isUpdatingGroup={isUpdatingGroup}
              isUpdatingSettings={isUpdatingSettings}
              isLeavingGroup={isLeavingGroup}
              isDeletingGroup={isDeletingGroup}
              onUpdateGroupInfo={updateGroupInfo}
              onUpdateGroupSettings={updateGroupSettings}
              onLeaveGroup={leaveGroup}
              onDeleteGroup={deleteGroup}
            />
          )}
        </div>
      )}
    </Modal>
  );
}

export default GroupInfoModal;