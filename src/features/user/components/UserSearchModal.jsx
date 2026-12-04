/**
 * New Direct Chat & Contact Discovery Modal
 * Searches users (>= 2 chars) or displays recent contacts & suggestions,
 * then initiates a 1-on-1 direct chat via POST /api/v1/chats/direct.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus, Search, Users } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { SearchInput } from "@/components/common/SearchInput";
import { Skeleton } from "@/components/common/Skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { Spinner } from "@/components/common/Spinner";
import { UserListItem } from "./UserListItem";
import { useUserSearch } from "../hooks/useUserSearch";
import { useChats } from "@/features/chat/hooks/useChats";

export function UserSearchModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [startingChatUserId, setStartingChatUserId] = useState(null);

  const {
    isSearchActive,
    debouncedQuery,
    searchResults,
    isSearching,
    recentContacts,
    isLoadingRecent,
    suggestedUsers,
    isLoadingSuggestions,
  } = useUserSearch(searchTerm, { enabled: isOpen });

  const { createDirectChat } = useChats();

  const handleSelectUser = async (user) => {
    const targetId = user.id || user._id;
    if (!targetId || startingChatUserId) return;

    try {
      setStartingChatUserId(targetId);
      await createDirectChat(targetId);
      setSearchTerm("");
      onClose();
    } finally {
      setStartingChatUserId(null);
    }
  };

  const handleClose = () => {
    setSearchTerm("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("users.search.title")}
      size="md"
    >
      <div className="space-y-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClear={() => setSearchTerm("")}
          placeholder={t("users.search.placeholder")}
          autoFocus
        />

        <div className="max-h-[52vh] overflow-y-auto space-y-4 pr-1">
          {isSearchActive ? (
            isSearching ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : searchResults.length === 0 ? (
              <EmptyState
                icon={<Search className="w-6 h-6" />}
                title={t("users.search.noResults")}
                description={
                  debouncedQuery
                    ? `No accounts matched "${debouncedQuery}".`
                    : t("users.search.promptDesc")
                }
              />
            ) : (
              <div className="space-y-1">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Search Results ({searchResults.length})
                </p>
                {searchResults.map((user) => {
                  const uid = user.id || user._id;
                  const isPending = startingChatUserId === uid;
                  return (
                    <UserListItem
                      key={uid}
                      user={user}
                      disabled={Boolean(startingChatUserId)}
                      onClick={() => handleSelectUser(user)}
                      rightAction={
                        isPending ? (
                          <Spinner size="sm" />
                        ) : (
                          <MessageSquarePlus className="w-4 h-4 text-[var(--brand-primary)]" />
                        )
                      }
                    />
                  );
                })}
              </div>
            )
          ) : (
            <>
              {/* Recent Contacts Section */}
              {(isLoadingRecent || recentContacts.length > 0) && (
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Recent Contacts
                  </p>
                  {isLoadingRecent ? (
                    <div className="space-y-2">
                      <Skeleton className="h-14 w-full rounded-xl" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                    </div>
                  ) : (
                    recentContacts.map((user) => {
                      const uid = user.id || user._id;
                      const isPending = startingChatUserId === uid;
                      return (
                        <UserListItem
                          key={uid}
                          user={user}
                          disabled={Boolean(startingChatUserId)}
                          onClick={() => handleSelectUser(user)}
                          rightAction={
                            isPending ? (
                              <Spinner size="sm" />
                            ) : (
                              <MessageSquarePlus className="w-4 h-4 text-[var(--text-muted)]" />
                            )
                          }
                        />
                      );
                    })
                  )}
                </div>
              )}

              {/* Suggested Users Section */}
              {(isLoadingSuggestions || suggestedUsers.length > 0) && (
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Suggested People
                  </p>
                  {isLoadingSuggestions ? (
                    <div className="space-y-2">
                      <Skeleton className="h-14 w-full rounded-xl" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                    </div>
                  ) : (
                    suggestedUsers.map((user) => {
                      const uid = user.id || user._id;
                      const isPending = startingChatUserId === uid;
                      return (
                        <UserListItem
                          key={uid}
                          user={user}
                          disabled={Boolean(startingChatUserId)}
                          onClick={() => handleSelectUser(user)}
                          rightAction={
                            isPending ? (
                              <Spinner size="sm" />
                            ) : (
                              <MessageSquarePlus className="w-4 h-4 text-[var(--text-muted)]" />
                            )
                          }
                        />
                      );
                    })
                  )}
                </div>
              )}

              {!isLoadingRecent &&
                !isLoadingSuggestions &&
                recentContacts.length === 0 &&
                suggestedUsers.length === 0 && (
                  <EmptyState
                    icon={<Users className="w-6 h-6" />}
                    title="Find people on SAMVOX"
                    description="Type at least 2 characters above to search by name or username."
                  />
                )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default UserSearchModal;