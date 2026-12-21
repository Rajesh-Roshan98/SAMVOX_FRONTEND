/**
 * User Discovery & Relationship Mutation Hook
 * Enforces debounced search (>= 2 chars per Joi validation) and manages user moderation caches.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { userApi } from "../api/userApi";
import { queryKeys } from "@/constants/queryKeys";
import { useDebounce } from "@/hooks/useDebounce";

/**
 * Normalizes paginated or array responses from user discovery endpoints.
 */
function extractUserList(response) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.users)) return response.users;
  if (Array.isArray(response.contacts)) return response.contacts;
  if (Array.isArray(response.suggestions)) return response.suggestions;
  if (Array.isArray(response.results)) return response.results;
  return [];
}

export function useUserSearch(searchTerm = "", options = {}) {
  const { enabled = true } = options;
  const queryClient = useQueryClient();
  const safeSearchTerm = typeof searchTerm === "string" ? searchTerm : "";
  const debouncedQuery = useDebounce(safeSearchTerm, 300);
  const trimmedQuery = debouncedQuery.trim();
  const minLength = 3;
  const isAtHandle = trimmedQuery.startsWith("@") && trimmedQuery.length >= 2;
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedQuery);
  const isSearchActive = enabled && (isAtHandle || isEmail || trimmedQuery.length >= minLength);

  // 1. DEBOUNCED PRIVATE DIRECTORY SEARCH (Exact @username / email or >= 3 chars discoverable/contacts)
  const searchQuery = useQuery({
    queryKey: queryKeys.users.search(trimmedQuery),
    queryFn: () => userApi.searchUsers({ query: trimmedQuery, limit: 25 }),
    enabled: isSearchActive,
    staleTime: 1000 * 30,
    select: extractUserList,
  });

  // 2. SAVED CONTACTS (Primary private list when search is empty)
  const contactsQuery = useQuery({
    queryKey: queryKeys.users.contacts(50),
    queryFn: () => userApi.getContacts({ limit: 50 }),
    enabled: enabled && !isSearchActive,
    staleTime: 1000 * 60 * 2,
    select: extractUserList,
  });

  // 3. RECENT CONTACTS FALLBACK (When modal opens with empty query)
  const recentContactsQuery = useQuery({
    queryKey: queryKeys.users.recentContacts(10),
    queryFn: () => userApi.getRecentContacts({ limit: 10 }),
    enabled: enabled && !isSearchActive,
    staleTime: 1000 * 60 * 2,
    select: extractUserList,
  });

  // 4. RELATIONSHIP MUTATIONS (Block / Unblock / Mute / Unmute / Report)
  const blockMutation = useMutation({
    mutationFn: (userId) => userApi.blockUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("users.toasts.blocked"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.blockUserFailed"), { description: err.message });
    },
  });

  const unblockMutation = useMutation({
    mutationFn: (userId) => userApi.unblockUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("users.toasts.unblocked"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.unblockUserFailed"), { description: err.message });
    },
  });

  const muteMutation = useMutation({
    mutationFn: (userId) => userApi.muteUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("chat.toasts.muteSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.muteUserFailed"), { description: err.message });
    },
  });

  const unmuteMutation = useMutation({
    mutationFn: (userId) => userApi.unmuteUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("chat.toasts.unmuteSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.unmuteUserFailed"), { description: err.message });
    },
  });

  const addContactMutation = useMutation({
    mutationFn: (userId) => userApi.addContact(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.contacts(50) });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("users.toasts.contactAdded"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.addContactFailed"), { description: err.message });
    },
  });

  const removeContactMutation = useMutation({
    mutationFn: (userId) => userApi.removeContact(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.contacts(50) });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success(i18n.t("users.toasts.contactRemoved"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.removeContactFailed"), { description: err.message });
    },
  });

  const reportMutation = useMutation({
    mutationFn: ({ userId, reason, details }) =>
      userApi.reportUser(userId, { reason, details }),
    onSuccess: () => {
      toast.success(i18n.t("users.toasts.reported"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.reportUserFailed"), { description: err.message });
    },
  });

  return {
    isSearchActive,
    debouncedQuery: trimmedQuery,
    searchResults: searchQuery.data || [],
    isSearching: searchQuery.isLoading || searchQuery.isFetching,
    searchError: searchQuery.error,
    recentContacts: recentContactsQuery.data || [],
    isLoadingRecent: recentContactsQuery.isLoading,
    savedContacts: contactsQuery.data || [],
    isLoadingContacts: contactsQuery.isLoading,
    // Mutations
    addContact: addContactMutation.mutateAsync,
    isAddingContact: addContactMutation.isPending,
    removeContact: removeContactMutation.mutateAsync,
    isRemovingContact: removeContactMutation.isPending,
    blockUser: blockMutation.mutateAsync,
    isBlocking: blockMutation.isPending,
    unblockUser: unblockMutation.mutateAsync,
    isUnblocking: unblockMutation.isPending,
    muteUser: muteMutation.mutateAsync,
    unmuteUser: unmuteMutation.mutateAsync,
    reportUser: reportMutation.mutateAsync,
    isReporting: reportMutation.isPending,
  };
}

export default useUserSearch;