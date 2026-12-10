/**
 * New Direct Chat & Contact Discovery Modal
 * Searches users (>= 2 chars) or displays recent contacts & suggestions,
 * then initiates a 1-on-1 direct chat via POST /api/v1/chats/direct.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus, Users, UserPlus, UserCheck } from "lucide-react";
import noSearchResultsImg from "@/assets/images/no-search-results.svg";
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
    savedContacts,
    isLoadingContacts,
    addContact,
    removeContact,
  } = useUserSearch(searchTerm, { enabled: isOpen });

  const savedContactIds = new Set(
    savedContacts.map((c) => (c.id || c._id)?.toString()).filter(Boolean)
  );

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
          placeholder={t("users.search.privatePlaceholder", "Search @username, exact email, or contacts...")}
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
                icon={<img src={noSearchResultsImg} alt="" aria-hidden="true" className="w-12 h-12 object-contain" />}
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
                  const isSaved = savedContactIds.has(uid?.toString());
                  return (
                    <UserListItem
                      key={uid}
                      user={user}
                      disabled={Boolean(startingChatUserId)}
                      onClick={() => handleSelectUser(user)}
                      rightAction={
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isSaved) removeContact(uid);
                              else addContact(uid);
                            }}
                            title={isSaved ? "Remove Contact" : "Save Contact"}
                            aria-label={isSaved ? "Remove Contact" : "Save Contact"}
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                          >
                            {isSaved ? (
                              <UserCheck className="w-4 h-4 text-[var(--brand-primary)]" />
                            ) : (
                              <UserPlus className="w-4 h-4" />
                            )}
                          </button>
                          {isPending ? (
                            <Spinner size="sm" />
                          ) : (
                            <MessageSquarePlus className="w-4 h-4 text-[var(--brand-primary)]" />
                          )}
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )
          ) : (
            <>
              {/* Saved Contacts Section */}
              {(isLoadingContacts || savedContacts.length > 0) && (
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t("users.search.savedContacts", "Saved Contacts")}
                  </p>
                  {isLoadingContacts ? (
                    <div className="space-y-2">
                      <Skeleton className="h-14 w-full rounded-xl" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                    </div>
                  ) : (
                    savedContacts.map((user) => {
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
                    })
                  )}
                </div>
              )}

              {/* Recent Chats Section */}
              {(isLoadingRecent || recentContacts.length > 0) && (
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t("users.search.recentChats", "Recent Chats")}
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

              {!isLoadingRecent &&
                !isLoadingContacts &&
                recentContacts.length === 0 &&
                savedContacts.length === 0 && (
                  <EmptyState
                    icon={<Users className="w-6 h-6" />}
                    title={t("users.search.privateEmptyTitle", "Start a private conversation")}
                    description={t(
                      "users.search.privateEmptyDesc",
                      "Enter an exact @username or email address above to find someone and save them to your contacts."
                    )}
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