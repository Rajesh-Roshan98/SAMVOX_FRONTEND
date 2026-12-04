/**
 * Group Community Overview, Roster, Invite Link & Settings Modal
 * Combines group identity, icon upload, Members tab, Invite Link manager, and Settings tab.
 */

import { useState, useRef } from "react";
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

  const handleCopyInvite = async () => {
    if (!inviteCode) return;
    try {
      await navigator.clipboard.writeText(inviteCode);
      toast.success("Invite code copied to clipboard");
    } catch {
      toast.error("Failed to copy invite code");
    }
  };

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
              <div>
                <h4 className="text-xs font-bold text-[var(--text-primary)]">
                  Group Invite Link
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Anyone with an active invite link or code can join this group.
                </p>
              </div>

              {inviteCode ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <code className="flex-1 text-xs font-mono text-[var(--text-primary)] truncate">
                      {inviteCode}
                    </code>
                    <Button
                      type="button"
                      variant="primary"
                      size="xs"
                      onClick={handleCopyInvite}
                    >
                      <Copy className="w-3.5 h-3.5 mr-1" />
                      Copy Code
                    </Button>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        isLoading={isGeneratingInvite}
                        onClick={() => generateInviteLink()}
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                        Reset Link
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="xs"
                        onClick={() => revokeInviteLink()}
                      >
                        <Ban className="w-3.5 h-3.5 mr-1.5" />
                        Revoke Link
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-4 text-center space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">
                    No active invite link has been generated for this group yet.
                  </p>
                  {isAdmin && (
                    <Button
                      type="button"
                      variant="primary"
                      size="xs"
                      isLoading={isGeneratingInvite}
                      onClick={() => generateInviteLink()}
                    >
                      <Link2 className="w-3.5 h-3.5 mr-1.5" />
                      Generate Invite Link
                    </Button>
                  )}
                </div>
              )}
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