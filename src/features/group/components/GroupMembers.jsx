/**
 * Group Roster, Pending Join Requests & Role Administration Component
 * Renders searchable members sorted by role (Creator -> Admin -> Member),
 * pending private join requests for admins, and role/kick/ownership actions.
 */

import { useState, useMemo } from "react";
import {
  Crown,
  Shield,
  UserPlus,
  MoreVertical,
  UserMinus,
  ShieldCheck,
  ShieldOff,
  ArrowRightLeft,
  Check,
  X,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { SearchInput } from "@/components/common/SearchInput";
import { Button } from "@/components/common/Button";
import { Dropdown } from "@/components/common/Dropdown";
import { Modal } from "@/components/common/Modal";
import { AddMembersModal } from "./AddMembersModal";
import { authStore } from "@/features/auth/store/authStore";
import { cn } from "@/utils/cn";

export function GroupMembers({
  groupId,
  members = [],
  creatorId,
  admins = [],
  pendingRequests = [],
  maxMembers,
  isCreator,
  isAdmin,
  canAddMembers,
  onPromoteAdmin,
  onDemoteAdmin,
  onRemoveMember,
  onTransferOwnership,
  onApproveRequest,
  onRejectRequest,
}) {
  const currentUserId = authStore((state) => state.user?.id || state.user?._id);

  const [memberSearch, setMemberSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // { type: "remove" | "transfer", userId, name }

  const adminSet = useMemo(() => {
    const set = new Set(
      (admins || []).map((a) => (a?.id || a?._id || a || "").toString())
    );
    if (creatorId) set.add(creatorId.toString());
    return set;
  }, [admins, creatorId]);

  const normalizedMembers = useMemo(() => {
    const list = (members || []).map((m) => {
      const userObj = typeof m.user === "object" && m.user !== null ? m.user : { id: m.user || m };
      const uid = (userObj.id || userObj._id || "").toString();
      const memberIsCreator = Boolean(creatorId && uid === creatorId.toString());
      const memberIsAdmin = memberIsCreator || adminSet.has(uid) || m.role === "admin";

      return {
        uid,
        user: userObj,
        name: userObj.name || userObj.username || "Member",
        username: userObj.username || "",
        avatar: userObj.avatar || null,
        role: memberIsCreator ? "creator" : memberIsAdmin ? "admin" : "member",
        joinedAt: m.joinedAt,
      };
    });

    const roleRank = { creator: 0, admin: 1, member: 2 };

    return list
      .filter((item) => {
        if (!memberSearch.trim()) return true;
        const q = memberSearch.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.username.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => roleRank[a.role] - roleRank[b.role] || a.name.localeCompare(b.name));
  }, [members, creatorId, adminSet, memberSearch]);

  const handleConfirmExecute = async () => {
    if (!confirmAction) return;
    if (confirmAction.type === "remove") {
      await onRemoveMember?.(confirmAction.userId);
    } else if (confirmAction.type === "transfer") {
      await onTransferOwnership?.(confirmAction.userId);
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {members.length}
          {maxMembers ? ` / ${maxMembers}` : ""} participants
        </span>

        {canAddMembers && (
          <Button
            type="button"
            variant="primary"
            size="xs"
            onClick={() => setIsAddModalOpen(true)}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1" />
            Add Members
          </Button>
        )}
      </div>

      {/* Pending Private Join Requests (Admins / Creator Only) */}
      {isAdmin && Array.isArray(pendingRequests) && pendingRequests.length > 0 && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
            Pending Join Requests ({pendingRequests.length})
          </p>
          <div className="space-y-2">
            {pendingRequests.map((reqItem) => {
              const reqUser =
                typeof reqItem.user === "object" && reqItem.user !== null
                  ? reqItem.user
                  : { id: reqItem.user || reqItem };
              const reqUid = (reqUser.id || reqUser._id || "").toString();

              return (
                <div
                  key={reqUid}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      size="sm"
                      src={reqUser.avatar}
                      name={reqUser.name || reqUser.username}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {reqUser.name || reqUser.username || "User"}
                      </p>
                      {reqUser.username && (
                        <p className="text-[10px] text-[var(--text-muted)] truncate">
                          @{reqUser.username}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onApproveRequest?.(reqUid)}
                      title="Approve request"
                      className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectRequest?.(reqUid)}
                      title="Decline request"
                      className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 hover:bg-rose-500/25 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search Members */}
      <SearchInput
        value={memberSearch}
        onChange={(e) => setMemberSearch(e.target.value)}
        onClear={() => setMemberSearch("")}
        placeholder="Filter members by name or username..."
      />

      {/* Members Roster */}
      <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {normalizedMembers.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">
            No matching members found.
          </div>
        ) : (
          normalizedMembers.map((member) => {
            const isSelf =
              currentUserId && member.uid === currentUserId.toString();

            const actions = [];
            if (isAdmin && !isSelf && member.role !== "creator") {
              if (member.role === "member") {
                actions.push({
                  label: "Promote to Admin",
                  icon: <ShieldCheck className="w-3.5 h-3.5" />,
                  onClick: () => onPromoteAdmin?.(member.uid),
                });
              } else if (member.role === "admin") {
                actions.push({
                  label: "Demote to Member",
                  icon: <ShieldOff className="w-3.5 h-3.5" />,
                  onClick: () => onDemoteAdmin?.(member.uid),
                });
              }

              if (isCreator) {
                actions.push({
                  label: "Transfer Ownership",
                  icon: <ArrowRightLeft className="w-3.5 h-3.5" />,
                  onClick: () =>
                    setConfirmAction({
                      type: "transfer",
                      userId: member.uid,
                      name: member.name,
                    }),
                });
              }

              actions.push({ divider: true });
              actions.push({
                label: "Remove from Group",
                icon: <UserMinus className="w-3.5 h-3.5" />,
                destructive: true,
                onClick: () =>
                  setConfirmAction({
                    type: "remove",
                    userId: member.uid,
                    name: member.name,
                  }),
              });
            }

            return (
              <div
                key={member.uid}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar size="sm" src={member.avatar} name={member.name} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {member.name}
                      </p>
                      {isSelf && (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          (You)
                        </span>
                      )}
                    </div>
                    {member.username && (
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        @{member.username}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {member.role === "creator" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/25">
                      <Crown className="w-2.5 h-2.5" />
                      Owner
                    </span>
                  )}
                  {member.role === "admin" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border border-[var(--brand-primary)]/25">
                      <Shield className="w-2.5 h-2.5" />
                      Admin
                    </span>
                  )}

                  {actions.length > 0 && (
                    <Dropdown
                      align="right"
                      trigger={
                        <button
                          type="button"
                          aria-label={`Manage ${member.name}`}
                          className={cn(
                            "p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                          )}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      }
                      items={actions}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Members Modal */}
      <AddMembersModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        groupId={groupId}
        existingMembers={members}
      />

      {/* Confirmation Modal for Kick / Transfer Ownership */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction?.type === "transfer"
            ? "Transfer Group Ownership?"
            : "Remove Member?"
        }
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {confirmAction?.type === "transfer"
              ? `Are you sure you want to transfer ownership of this group to ${confirmAction?.name}? You will become a regular Admin.`
              : `Are you sure you want to remove ${confirmAction?.name} from this group?`}
          </p>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmAction(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={confirmAction?.type === "transfer" ? "primary" : "danger"}
              size="sm"
              onClick={handleConfirmExecute}
            >
              {confirmAction?.type === "transfer" ? "Transfer Ownership" : "Remove"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default GroupMembers;