/**
 * Blocked Users Management Modal
 * Derives blocked contacts from cached inbox conversations (isBlocked === true)
 * and unblocks via DELETE /api/v1/users/:id/block.
 */

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ShieldOff, UserCheck } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { UserListItem } from "./UserListItem";
import { useChats } from "@/features/chat/hooks/useChats";
import { useUserSearch } from "../hooks/useUserSearch";
import { authStore } from "@/features/auth/store/authStore";

export function BlockedUsersModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [targetUnblockUser, setTargetUnblockUser] = useState(null);
  const currentUser = authStore((state) => state.user);
  const setUser = authStore((state) => state.setUser);
  const { rawChats } = useChats();
  const { unblockUser, isUnblocking } = useUserSearch("", { enabled: false });

  // Derive blocked users from inbox chats flagged with isBlocked and user profile list
  const blockedUsers = useMemo(() => {
    const map = new Map();

    // 1. Check direct chats marked isBlocked from ChatMapper
    (rawChats || []).forEach((chat) => {
      if (!chat.isGroupChat && chat.isBlocked && chat.participantId) {
        map.set(chat.participantId, {
          id: chat.participantId,
          name: chat.name || "Blocked User",
          avatar: chat.avatar || null,
          username: "",
        });
      }
    });

    // 2. Merge any populated blockedUsers array if attached on authStore.user
    if (Array.isArray(currentUser?.blockedUsers)) {
      currentUser.blockedUsers.forEach((entry) => {
        const uid = typeof entry === "string" ? entry : entry.id || entry._id;
        if (uid && !map.has(uid)) {
          map.set(uid, {
            id: uid,
            name: typeof entry === "object" ? entry.name || entry.username : "Blocked User",
            avatar: typeof entry === "object" ? entry.avatar || null : null,
            username: typeof entry === "object" ? entry.username || "" : "",
          });
        }
      });
    }

    return Array.from(map.values());
  }, [rawChats, currentUser]);

  const handleConfirmUnblock = async () => {
    if (!targetUnblockUser) return;
    const uid = targetUnblockUser.id;
    setTargetUnblockUser(null);
    await unblockUser(uid);
    if (currentUser && setUser && Array.isArray(currentUser.blockedUsers)) {
      setUser({
        ...currentUser,
        blockedUsers: currentUser.blockedUsers.filter(
          (entry) => (typeof entry === "string" ? entry : entry?.id || entry?._id) !== uid
        ),
      });
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={t("users.blocked.title")}
        size="md"
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            {t("users.blocked.emptyDesc")}
          </p>

          <div className="max-h-[50dvh] overflow-y-auto space-y-1.5 pr-1">
            {blockedUsers.length === 0 ? (
              <EmptyState
                icon={<ShieldOff className="w-6 h-6" />}
                title={t("users.blocked.empty")}
                description={t("users.blocked.emptyDesc")}
              />
            ) : (
              blockedUsers.map((user) => (
                <UserListItem
                  key={user.id}
                  user={user}
                  subtitle={t("users.blocked.blockedLabel")}
                  rightAction={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      isLoading={isUnblocking && targetUnblockUser?.id === user.id}
                      onClick={() => setTargetUnblockUser(user)}
                      leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                      className="text-xs"
                    >
                      Unblock
                    </Button>
                  }
                />
              ))
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(targetUnblockUser)}
        title="Unblock Contact?"
        message={`Unblocking ${targetUnblockUser?.name || "this user"} will allow them to message you again.`}
        confirmLabel="Unblock User"
        cancelLabel="Cancel"
        isLoading={isUnblocking}
        onConfirm={handleConfirmUnblock}
        onClose={() => setTargetUnblockUser(null)}
      />
    </>
  );
}

export default BlockedUsersModal;