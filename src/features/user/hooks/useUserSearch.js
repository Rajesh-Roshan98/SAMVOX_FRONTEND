/**
 * User Discovery & Relationship Mutation Hook
 * Enforces debounced search (>= 2 chars per Joi validation) and manages user moderation caches.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userApi } from "../api/userApi";
import { queryKeys } from "@/constants/queryKeys";
import { useDebounce } from "@/hooks/useDebounce";
import { APP_CONSTANTS } from "@/constants/appConstants";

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
  const minLength = APP_CONSTANTS?.VALIDATION?.USER_SEARCH_MIN_LENGTH || 2;
  const isSearchActive = enabled && trimmedQuery.length >= minLength;

  // 1. DEBOUNCED DIRECTORY SEARCH (>= 2 chars)
  const searchQuery = useQuery({
    queryKey: queryKeys.users.search(trimmedQuery),
    queryFn: () => userApi.searchUsers({ query: trimmedQuery, limit: 25 }),
    enabled: isSearchActive,
    staleTime: 1000 * 30,
    select: extractUserList,
  });

  // 2. RECENT CONTACTS FALLBACK (When modal opens with < 2 chars)
  const recentContactsQuery = useQuery({
    queryKey: queryKeys.users.recentContacts(10),
    queryFn: () => userApi.getRecentContacts({ limit: 10 }),
    enabled: enabled && !isSearchActive,
    staleTime: 1000 * 60 * 2,
    select: extractUserList,
  });

  // 3. SUGGESTED USERS FALLBACK
  const suggestedUsersQuery = useQuery({
    queryKey: queryKeys.users.suggestions(10),
    queryFn: () => userApi.getSuggestedUsers({ limit: 10 }),
    enabled: enabled && !isSearchActive,
    staleTime: 1000 * 60 * 5,
    select: extractUserList,
  });

  // 4. RELATIONSHIP MUTATIONS (Block / Unblock / Mute / Unmute / Report)
  const blockMutation = useMutation({
    mutationFn: (userId) => userApi.blockUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success("User Blocked", {
        description: "You will no longer receive direct messages from this user.",
      });
    },
    onError: (err) => {
      toast.error("Block Failed", { description: err.message });
    },
  });

  const unblockMutation = useMutation({
    mutationFn: (userId) => userApi.unblockUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success("User Unblocked", {
        description: "Direct messaging has been restored.",
      });
    },
    onError: (err) => {
      toast.error("Unblock Failed", { description: err.message });
    },
  });

  const muteMutation = useMutation({
    mutationFn: (userId) => userApi.muteUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success("Notifications Muted");
    },
    onError: (err) => {
      toast.error("Action Failed", { description: err.message });
    },
  });

  const unmuteMutation = useMutation({
    mutationFn: (userId) => userApi.unmuteUser(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all(), "detail", userId] });
      toast.success("Notifications Unmuted");
    },
    onError: (err) => {
      toast.error("Action Failed", { description: err.message });
    },
  });

  const reportMutation = useMutation({
    mutationFn: ({ userId, reason, details }) =>
      userApi.reportUser(userId, { reason, details }),
    onSuccess: () => {
      toast.success("Report Submitted", {
        description: "Thank you. Our trust & safety team will review this account.",
      });
    },
    onError: (err) => {
      toast.error("Report Failed", { description: err.message });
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
    suggestedUsers: suggestedUsersQuery.data || [],
    isLoadingSuggestions: suggestedUsersQuery.isLoading,
    // Mutations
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