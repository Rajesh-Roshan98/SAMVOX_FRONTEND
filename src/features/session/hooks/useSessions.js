/**
 * Master Sessions Facade Hook
 * Combines TanStack Query data synchronization with session mutation lifecycles.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { sessionApi } from "../api/sessionApi";
import { queryKeys } from "@/constants/queryKeys";
import { authStore } from "@/features/auth/store/authStore";
import { ROUTES } from "@/constants/routes";

export function useSessions() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = authStore((state) => state.user);
  const clearAuth = authStore((state) => state.logout);
  const userId = user?.id || user?._id || null;

  // 1. QUERY: ACTIVE SESSIONS DIRECTORY
  const {
    data,
    isLoading: isLoadingSessions,
    isRefetching: isRefetchingSessions,
    error: sessionsError,
    refetch: refetchSessions,
  } = useQuery({
    queryKey: queryKeys.sessions.list(userId),
    queryFn: () => sessionApi.getActiveSessions(),
    enabled: Boolean(userId),
    staleTime: 1000 * 30, // 30 seconds fresh cache
    refetchOnWindowFocus: true, // Refresh list when user returns to window
    select: (responseData) => {
      const rawSessions = responseData?.sessions || [];
      const totalCount = responseData?.totalActiveSessions || rawSessions.length;

      // Always sort so current device stays pinned at index 0, followed by newest activity
      const sorted = [...rawSessions].sort((a, b) => {
        if (a.isCurrent) return -1;
        if (b.isCurrent) return 1;
        return new Date(b.lastActiveAt || 0) - new Date(a.lastActiveAt || 0);
      });

      return {
        totalActiveSessions: totalCount,
        sessions: sorted,
      };
    },
  });

  // 2. MUTATION: REVOKE SINGLE SESSION
  const revokeSessionMutation = useMutation({
    mutationFn: ({ sessionId }) => sessionApi.revokeSession(sessionId),
    onSuccess: (_, variables) => {
      // Invalidate and refetch session list
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.list(userId) });

      // Check if user manually revoked their current active device
      if (variables?.isCurrent) {
        toast.info("Session Terminated", {
          description: "You logged out of this device.",
        });
        clearAuth();
        queryClient.clear();
        navigate(ROUTES.AUTH.LOGIN, { replace: true });
        return;
      }

      toast.success("Device Logged Out", {
        description: "The remote session has been revoked.",
      });
    },
    onError: (error) => {
      toast.error("Revocation Failed", {
        description: error.message || "Could not log out the remote device.",
      });
    },
  });

  // 3. MUTATION: REVOKE ALL OTHER SESSIONS
  const revokeOthersMutation = useMutation({
    mutationFn: () => sessionApi.revokeOtherSessions(),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.list(userId) });
      toast.success("Other Devices Disconnected", {
        description: response?.message || "All other active sessions have been logged out.",
      });
    },
    onError: (error) => {
      toast.error("Action Failed", {
        description: error.message || "Could not log out other sessions.",
      });
    },
  });

  // 4. MUTATION: PANIC LOGOUT ALL
  const revokeAllMutation = useMutation({
    mutationFn: () => sessionApi.revokeAllSessions(),
    onSuccess: () => {
      toast.info("All Sessions Revoked", {
        description: "You have been logged out of all devices.",
      });
      clearAuth();
      queryClient.clear();
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error("Logout Failed", {
        description: error.message || "Could not revoke all sessions.",
      });
    },
  });

  return {
    sessions: data?.sessions || [],
    totalActiveSessions: data?.totalActiveSessions || 0,
    isLoadingSessions,
    isRefetchingSessions,
    sessionsError,
    refetchSessions,
    // Actions
    revokeSession: (sessionId, isCurrent = false) =>
      revokeSessionMutation.mutateAsync({ sessionId, isCurrent }),
    isRevokingSession: revokeSessionMutation.isPending,
    revokeOtherSessions: revokeOthersMutation.mutateAsync,
    isRevokingOthers: revokeOthersMutation.isPending,
    revokeAllSessions: revokeAllMutation.mutateAsync,
    isRevokingAll: revokeAllMutation.isPending,
  };
}

export default useSessions;