/**
 * User Profile State & Synchronization Hook
 * Queries /api/v1/profile/me, manages profile/avatar/cover mutations,
 * and keeps Zustand authStore synchronized across the entire app.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { profileApi } from "../api/profileApi";
import { uploadApi } from "@/services/api/uploadApi";
import { authStore } from "@/features/auth/store/authStore";
import { queryKeys } from "@/constants/queryKeys";

export function useProfile() {
  const queryClient = useQueryClient();
  const isAuthenticated = authStore((state) => state.isAuthenticated);

  const syncUserToStore = (rawProfile) => {
    const profileObj = rawProfile?.user || rawProfile?.profile || rawProfile;
    if (!profileObj || typeof profileObj !== "object") return;

    queryClient.setQueryData(queryKeys.profile.me(), profileObj);

    const existingUser = authStore.getState().user || {};
    authStore.getState().setUser({
      ...existingUser,
      ...profileObj,
    });
  };

  // 1. FETCH CURRENT PRIVATE PROFILE
  const {
    data: rawProfile,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.profile.me(),
    queryFn: async () => {
      const data = await profileApi.getMyProfile();
      syncUserToStore(data);
      return data?.user || data?.profile || data;
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  const resolvedRaw = rawProfile?.user || rawProfile?.profile || rawProfile;
  const profile =
    (resolvedRaw && typeof resolvedRaw === "object" ? resolvedRaw : null) ||
    authStore.getState().user ||
    null;

  // 2. UPDATE PROFILE DETAILS
  const updateProfileMutation = useMutation({
    mutationFn: (payload) => profileApi.updateProfile(payload),
    onSuccess: (updated) => {
      syncUserToStore(updated);
      toast.success(i18n.t("profile.toasts.updateSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateProfileFailed"), { description: err.message });
    },
  });

  // 3. UPLOAD AVATAR
  const uploadAvatarMutation = useMutation({
    mutationFn: async (file) => {
      const uploaded = await uploadApi.uploadAvatar(file);
      const avatarUrl =
        typeof uploaded === "string"
          ? uploaded
          : uploaded?.avatar || uploaded?.url || uploaded?.data?.avatar;

      if (avatarUrl && !uploaded?.id && !uploaded?._id) {
        const current =
          queryClient.getQueryData(queryKeys.profile.me()) ||
          authStore.getState().user ||
          {};
        return { ...current, avatar: avatarUrl };
      }
      return uploaded;
    },
    onSuccess: (updated) => {
      syncUserToStore(updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      toast.success(i18n.t("profile.toasts.avatarUpdated"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateAvatarFailed"), { description: err.message });
    },
  });

  // 4. UPLOAD COVER IMAGE
  const uploadCoverMutation = useMutation({
    mutationFn: async (file) => {
      const uploaded = await uploadApi.uploadCover(file);
      const coverUrl =
        typeof uploaded === "string"
          ? uploaded
          : uploaded?.coverUrl ||
            uploaded?.coverImage ||
            uploaded?.url ||
            uploaded?.data?.coverUrl;

      if (coverUrl && !uploaded?.id && !uploaded?._id) {
        const current =
          queryClient.getQueryData(queryKeys.profile.me()) ||
          authStore.getState().user ||
          {};
        return { ...current, coverImage: coverUrl };
      }
      return uploaded;
    },
    onSuccess: (updated) => {
      syncUserToStore(updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      toast.success(i18n.t("profile.toasts.coverUpdated"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateCoverFailed"), { description: err.message });
    },
  });

  // 5. REMOVE AVATAR
  const deleteAvatarMutation = useMutation({
    mutationFn: () => profileApi.deleteAvatar(),
    onSuccess: (updated) => {
      syncUserToStore(updated || { ...profile, avatar: null });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      toast.success(i18n.t("profile.toasts.avatarRemoved"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.removeAvatarFailed"), { description: err.message });
    },
  });

  return {
    profile,
    isLoading,
    isFetching,
    error,
    refetch,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    uploadAvatar: uploadAvatarMutation.mutateAsync,
    isUploadingAvatar: uploadAvatarMutation.isPending,
    uploadCoverImage: uploadCoverMutation.mutateAsync,
    isUploadingCover: uploadCoverMutation.isPending,
    deleteAvatar: deleteAvatarMutation.mutateAsync,
    isDeletingAvatar: deleteAvatarMutation.isPending,
  };
}

export default useProfile;