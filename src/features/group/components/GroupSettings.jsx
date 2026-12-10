/**
 * Group Metadata, Permissions & Lifecycle Controls Panel
 * Handles group info updates (PUT /groups/:groupId), permission toggles
 * (PATCH /groups/:groupId/settings), and Leave / Delete actions.
 */

import { useState, useEffect, useCallback } from "react";
import { Save, LogOut, Trash2, ShieldAlert } from "lucide-react";
import { Input } from "@/components/common/Input";
import { TextArea } from "@/components/common/TextArea";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";

const PERMISSION_CONFIG = [
  {
    key: "allowMemberSendMessages",
    label: "Send Messages",
    description: "Allow regular members to post messages in this group",
  },
  {
    key: "allowMemberEditInfo",
    label: "Edit Group Info",
    description: "Allow regular members to update group name, icon, and bio",
  },
  {
    key: "allowMemberAdd",
    label: "Add Members",
    description: "Allow regular members to add other users to the group",
  },
  {
    key: "allowMemberInvite",
    label: "Share Invite Link",
    description: "Allow regular members to view and share the group invite link",
  },
  {
    key: "requireApprovalOnInvite",
    label: "Approve Invite Joins",
    description: "Require admin approval when someone joins via invite link",
  },
];

export function GroupSettings({
  group,
  isCreator,
  isAdmin,
  canEditInfo,
  isUpdatingGroup,
  isUpdatingSettings,
  isLeavingGroup,
  isDeletingGroup,
  onUpdateGroupInfo,
  onUpdateGroupSettings,
  onLeaveGroup,
  onDeleteGroup,
}) {
  const { emit } = useSocket();
  const groupId = group?.id || group?._id;

  const [prevGroup, setPrevGroup] = useState(group);
  const [name, setName] = useState(group?.name || "");
  const [description, setDescription] = useState(group?.description || "");
  const [isPublic, setIsPublic] = useState(Boolean(group?.isPublic));
  const [dangerModal, setDangerModal] = useState(null); // "leave" | "delete" | null

  if (prevGroup !== group) {
    setPrevGroup(group);
    if (group) {
      setName(group.name || "");
      setDescription(group.description || "");
      setIsPublic(Boolean(group.isPublic));
    }
  }

  // Emit non-destructive admin editing presence indicators
  const emitEditingStart = useCallback(() => {
    if (groupId && isAdmin) {
      emit(SOCKET_EVENTS.GROUP_SETTINGS_EDITING, { groupId });
    }
  }, [groupId, isAdmin, emit]);

  const emitEditingStop = useCallback(() => {
    if (groupId && isAdmin) {
      emit(SOCKET_EVENTS.GROUP_SETTINGS_EDITING_STOPPED, { groupId });
    }
  }, [groupId, isAdmin, emit]);

  useEffect(() => {
    return () => {
      emitEditingStop();
    };
  }, [emitEditingStop]);

  const handleInfoSave = async (e) => {
    e.preventDefault();
    if (!canEditInfo) return;

    const payload = {};
    const trimmedName = name.trim();
    if (trimmedName && trimmedName !== group?.name) {
      payload.name = trimmedName;
    }
    if (description.trim() !== (group?.description || "")) {
      payload.description = description.trim();
    }
    if (isPublic !== Boolean(group?.isPublic)) {
      payload.isPublic = isPublic;
    }

    if (Object.keys(payload).length === 0) return;
    await onUpdateGroupInfo?.(payload);
    emitEditingStop();
  };

  const handleTogglePermission = async (key, nextValue) => {
    if (!isAdmin) return;
    await onUpdateGroupSettings?.({ [key]: nextValue });
  };

  const handleConfirmDanger = async () => {
    if (dangerModal === "leave") {
      await onLeaveGroup?.();
    } else if (dangerModal === "delete") {
      await onDeleteGroup?.();
    }
    setDangerModal(null);
  };

  return (
    <div className="space-y-6 max-h-[65vh] overflow-y-auto pr-1">
      {/* 1. Group Details Form */}
      <form onSubmit={handleInfoSave} className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Group Details
        </h4>

        <Input
          label="Group Name"
          value={name}
          disabled={!canEditInfo}
          onFocus={emitEditingStart}
          onChange={(e) => setName(e.target.value)}
        />

        <TextArea
          label="Description"
          rows={2}
          value={description}
          disabled={!canEditInfo}
          onFocus={emitEditingStart}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 text-xs cursor-pointer">
          <span className="font-medium text-[var(--text-primary)]">
            Public Group Visibility
          </span>
          <input
            type="checkbox"
            checked={isPublic}
            disabled={!canEditInfo}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer disabled:cursor-not-allowed"
          />
        </label>

        {canEditInfo && (
          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              variant="primary"
              size="xs"
              isLoading={isUpdatingGroup}
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              Save Details
            </Button>
          </div>
        )}
      </form>

      {/* 2. Member Permission Toggles (Admins Only) */}
      {isAdmin && (
        <div className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Member Permissions
          </h4>

          <div className="space-y-2">
            {PERMISSION_CONFIG.map((perm) => {
              const currentVal =
                perm.key === "allowMemberSendMessages"
                  ? group?.[perm.key] !== false
                  : Boolean(group?.[perm.key]);

              return (
                <label
                  key={perm.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] cursor-pointer hover:bg-[var(--bg-subtle)]/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {perm.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {perm.description}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={currentVal}
                    disabled={isUpdatingSettings}
                    onChange={(e) =>
                      handleTogglePermission(perm.key, e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--brand-primary)] shrink-0 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Danger Zone: Leave or Delete Group */}
      <div className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)]">
        <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">
          Group Actions
        </h4>

        {isCreator && (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-500">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              As group owner, you must transfer ownership to another member before leaving, or permanently delete the group below.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          {!isCreator && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              isLoading={isLeavingGroup}
              onClick={() => setDangerModal("leave")}
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Leave Group
            </Button>
          )}

          {isCreator && (
            <Button
              type="button"
              variant="danger"
              size="xs"
              isLoading={isDeletingGroup}
              onClick={() => setDangerModal("delete")}
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Delete Group
            </Button>
          )}
        </div>
      </div>

      {/* Confirm Leave / Delete Modal */}
      <Modal
        isOpen={Boolean(dangerModal)}
        onClose={() => setDangerModal(null)}
        title={
          dangerModal === "delete"
            ? "Delete Group Permanently?"
            : "Leave Group?"
        }
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {dangerModal === "delete"
              ? `Deleting "${group?.name}" will permanently remove the group and its settings for all members. This action cannot be undone.`
              : `Are you sure you want to leave "${group?.name}"?`}
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDangerModal(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDanger}
            >
              {dangerModal === "delete" ? "Delete Permanently" : "Leave Group"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default GroupSettings;