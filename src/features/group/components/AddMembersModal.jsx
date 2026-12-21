/**
 * Add Participants to Existing Group Dialog
 * Filters out users who are already group members and dispatches bulk addMembers (max 50).
 */

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { UserPlus, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/common/Modal";
import { SearchInput } from "@/components/common/SearchInput";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/common/Button";
import { Spinner } from "@/components/common/Spinner";
import { useUserSearch } from "@/features/user/hooks/useUserSearch";
import { useGroup } from "../hooks/useGroup";
import { APP_CONSTANTS } from "@/constants/appConstants";
import { cn } from "@/utils/cn";

export function AddMembersModal({
  isOpen,
  onClose,
  groupId,
  existingMembers = [],
}) {
  const { t } = useTranslation();
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [query, setQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setSelectedUsers([]);
      setQuery("");
    }
  }

  const {
    isSearchActive,
    searchResults,
    isSearching: isSearchingUsers,
    recentContacts,
    isLoadingRecent,
  } = useUserSearch(query, { enabled: isOpen });

  const results = isSearchActive ? searchResults : recentContacts;
  const isSearching = isSearchActive ? isSearchingUsers : isLoadingRecent;
  const { addMembers, isAddingMembers } = useGroup(groupId);

  // Build Set of existing participant IDs
  const existingMemberIds = useMemo(() => {
    const set = new Set();
    existingMembers.forEach((m) => {
      const userObj = m.user || m;
      const uid = userObj?.id || userObj?._id || userObj;
      if (uid) set.add(uid.toString());
    });
    return set;
  }, [existingMembers]);

  const toggleUser = (user) => {
    const uid = (user.id || user._id).toString();
    if (existingMemberIds.has(uid)) return;

    setSelectedUsers((prev) => {
      const exists = prev.some((u) => (u.id || u._id).toString() === uid);
      if (exists) {
        return prev.filter((u) => (u.id || u._id).toString() !== uid);
      }
      const maxBulkAdd = APP_CONSTANTS?.GROUP?.MAX_BULK_ADD || 50;
      if (prev.length >= maxBulkAdd) {
        toast.warning(t("groups.toasts.maxBulkAdd", { count: maxBulkAdd }));
        return prev;
      }
      return [...prev, user];
    });
  };

  const handleConfirmAdd = async () => {
    if (selectedUsers.length === 0) return;
    const userIds = selectedUsers.map((u) => (u.id || u._id).toString());
    await addMembers(userIds);
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Group Members"
      size="md"
    >
      <div className="space-y-4">
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery("")}
          placeholder="Search contacts to add..."
        />

        {/* Selected Chips */}
        {selectedUsers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            {selectedUsers.map((user) => {
              const uid = (user.id || user._id).toString();
              return (
                <span
                  key={uid}
                  className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full text-xs font-medium bg-[var(--brand-primary)]/15 text-[var(--text-primary)] border border-[var(--brand-primary)]/30"
                >
                  <Avatar size="xs" src={user.avatar} name={user.name} />
                  <span className="truncate max-w-[110px]">{user.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleUser(user)}
                    className="text-[var(--text-muted)] hover:text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {/* User List */}
        <div className="max-h-64 overflow-y-auto divide-y divide-[var(--border-subtle)] border border-[var(--border-default)] rounded-xl">
          {isSearching ? (
            <div className="flex justify-center py-8">
              <Spinner size="md" />
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No users found.
            </div>
          ) : (
            results.map((user) => {
              const uid = (user.id || user._id).toString();
              const alreadyMember = existingMemberIds.has(uid);
              const isSelected = selectedUsers.some(
                (u) => (u.id || u._id).toString() === uid
              );

              return (
                <button
                  key={uid}
                  type="button"
                  disabled={alreadyMember}
                  onClick={() => toggleUser(user)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors",
                    alreadyMember
                      ? "opacity-55 cursor-not-allowed bg-[var(--bg-subtle)]/30"
                      : isSelected
                      ? "bg-[var(--brand-primary)]/10"
                      : "hover:bg-[var(--bg-subtle)]"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar size="sm" src={user.avatar} name={user.name} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        @{user.username}
                      </p>
                    </div>
                  </div>

                  {alreadyMember ? (
                    <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0">
                      Already in group
                    </span>
                  ) : (
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0",
                        isSelected
                          ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                          : "border-[var(--border-default)]"
                      )}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isAddingMembers}
            disabled={selectedUsers.length === 0}
            onClick={handleConfirmAdd}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1.5" />
            Add {selectedUsers.length > 0 ? `(${selectedUsers.length})` : "Members"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default AddMembersModal;