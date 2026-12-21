/**
 * Master Group Community & Role-Based Access Control (RBAC) Hook
 * Manages group metadata queries, derived permission flags, and synchronized mutations.
 */

import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import i18n from "@/i18n";
import { groupApi } from "../api/groupApi";
import { uploadApi } from "@/services/api/uploadApi";
import { authStore } from "@/features/auth/store/authStore";
import { chatStore } from "@/features/chat/store/chatStore";
import { queryKeys } from "@/constants/queryKeys";
import { ROUTES } from "@/constants/routes";

export function useGroup(groupId = null) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const currentUserId = authStore((state) => state.user?.id || state.user?._id);

  // 1. FETCH GROUP DETAILS
  const {
    data: rawGroup,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.groups.detail(groupId),
    queryFn: () => groupApi.getGroupById(groupId),
    enabled: Boolean(groupId),
    staleTime: 1000 * 60,
  });

  const group = rawGroup?.group || rawGroup || null;

  // 2. DERIVED ROLE & PERMISSION FLAGS
  const permissions = useMemo(() => {
    if (!group || !currentUserId) {
      return {
        userRole: "member",
        isCreator: false,
        isAdmin: false,
        canEditInfo: false,
        canAddMembers: false,
        canShareInvite: false,
        canSendMessages: true,
      };
    }

    const uid = currentUserId.toString();
    const creatorId = (group.creatorId || group.creator?._id || group.creator || "").toString();
    const adminIds = Array.isArray(group.admins)
      ? group.admins.map((a) => (a.id || a._id || a).toString())
      : [];

    const isCreator = Boolean(creatorId && creatorId === uid);
    const isAdmin = isCreator || adminIds.includes(uid);
    const userRole = isCreator ? "creator" : isAdmin ? "admin" : "member";

    return {
      userRole,
      isCreator,
      isAdmin,
      canEditInfo: isAdmin || Boolean(group.allowMemberEditInfo),
      canAddMembers: isAdmin || Boolean(group.allowMemberAdd),
      canShareInvite: isAdmin || Boolean(group.allowMemberInvite),
      canSendMessages: isAdmin || group.allowMemberSendMessages !== false,
    };
  }, [group, currentUserId]);

  // Shared cache synchronization helper
  const syncGroupCaches = (targetGroupId = groupId) => {
    if (targetGroupId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(targetGroupId) });
    }
    queryClient.invalidateQueries({ queryKey: queryKeys.groups.all() });
    queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
  };

  // 3. CREATE GROUP (+ OPTIONAL ICON UPLOAD)
  const createGroupMutation = useMutation({
    mutationFn: async ({ iconFile = null, ...groupPayload }) => {
      const created = await groupApi.createGroup(groupPayload);
      const createdGroup = created?.group || created;
      const newId = createdGroup?.id || createdGroup?._id;

      if (iconFile && newId) {
        try {
          const uploaded = await uploadApi.uploadGroupIcon(newId, iconFile);
          return { ...(uploaded?.group || uploaded || createdGroup), _iconUploadFailed: false };
        } catch {
          return { ...createdGroup, _iconUploadFailed: true };
        }
      }
      return createdGroup;
    },
    onSuccess: (createdGroup) => {
      const newId = createdGroup?.id || createdGroup?._id;
      syncGroupCaches(newId);
      if (createdGroup?._iconUploadFailed) {
        toast.warning(i18n.t("groups.toasts.createSuccess"), {
          description: i18n.t("groups.toasts.createPartialIcon"),
        });
        return;
      }
      toast.success(i18n.t("groups.toasts.createSuccess"), {
        description: createdGroup?.name,
      });
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.createGroupFailed"), { description: err.message });
    },
  });

  // 4. UPDATE GROUP METADATA (Name, Description, Visibility)
  const updateGroupMutation = useMutation({
    mutationFn: (payload) => groupApi.updateGroup(groupId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("groups.toasts.updateSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateGroupFailed"), { description: err.message });
    },
  });

  // 5. UPLOAD GROUP ICON
  const uploadIconMutation = useMutation({
    mutationFn: (file) => uploadApi.uploadGroupIcon(groupId, file),
    onSuccess: () => {
      syncGroupCaches(groupId);
      toast.success(i18n.t("groups.toasts.updateSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateGroupIconFailed"), { description: err.message });
    },
  });

  // 6. UPDATE GROUP SETTINGS (Permission Toggles)
  const updateSettingsMutation = useMutation({
    mutationFn: (settingsPayload) => groupApi.updateGroupSettings(groupId, settingsPayload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("groups.toasts.updateSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.updateGroupSettingsFailed"), { description: err.message });
    },
  });

  // 7. MEMBER & ROLE MUTATIONS
  const addMembersMutation = useMutation({
    mutationFn: (userIds) => groupApi.addMembers(groupId, userIds),
    onSuccess: (updated, userIds) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(
        i18n.t("groups.toasts.memberAdded", { count: userIds.length })
      );
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.addMembersFailed"), { description: err.message });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => groupApi.removeMember(groupId, userId),
    onSuccess: () => {
      syncGroupCaches(groupId);
      toast.success(i18n.t("groups.toasts.memberRemoved"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.removeMemberFailed"), { description: err.message });
    },
  });

  const promoteAdminMutation = useMutation({
    mutationFn: (userId) => groupApi.promoteAdmin(groupId, userId),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("toast.success.promotedAdmin"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.promoteAdminFailed"), { description: err.message });
    },
  });

  const demoteAdminMutation = useMutation({
    mutationFn: (userId) => groupApi.demoteAdmin(groupId, userId),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("toast.success.demotedAdmin"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.demoteAdminFailed"), { description: err.message });
    },
  });

  const transferOwnershipMutation = useMutation({
    mutationFn: (newOwnerId) => groupApi.transferOwnership(groupId, newOwnerId),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("toast.success.transferredOwnership"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.transferOwnershipFailed"), { description: err.message });
    },
  });

  // 8. INVITE LINK & JOIN REQUEST MUTATIONS
  const generateInviteMutation = useMutation({
    mutationFn: (options = {}) => groupApi.generateInviteLink(groupId, options),
    onSuccess: (res) => {
      const code = res?.inviteCode || res;
      queryClient.setQueryData(queryKeys.groups.detail(groupId), (old) =>
        old
          ? {
              ...old,
              inviteCode: code,
              inviteStatus: res?.status || "ACTIVE",
              inviteCodeExpiresAt: res?.inviteCodeExpiresAt ?? null,
              inviteMaxUses: res?.inviteMaxUses ?? null,
              inviteUseCount: res?.inviteUseCount ?? 0,
              inviteRemainingUses: res?.remainingUses ?? res?.inviteMaxUses ?? null,
              inviteCreatedAt: res?.inviteCreatedAt ?? old.inviteCreatedAt ?? null,
              inviteCreatedBy: res?.inviteCreatedBy ?? old.inviteCreatedBy ?? null,
              inviteLastUsedAt: res?.inviteLastUsedAt ?? null,
              inviteRevokedAt: null,
              inviteVersion: res?.inviteVersion ?? (old.inviteVersion || 0) + 1,
            }
          : old
      );
      toast.success(
        res?.isReset ? i18n.t("toast.success.inviteReset") : i18n.t("toast.success.inviteGenerated")
      );
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.generateInviteFailed"), { description: err.message });
    },
  });

  const revokeInviteMutation = useMutation({
    mutationFn: () => groupApi.revokeInviteLink(groupId),
    onSuccess: (res) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), (old) =>
        old
          ? {
              ...old,
              inviteCode: null,
              inviteStatus: res?.status || "REVOKED",
              inviteCodeExpiresAt: null,
              inviteMaxUses: null,
              inviteUseCount: 0,
              inviteRemainingUses: null,
              inviteRevokedAt: res?.inviteRevokedAt ?? new Date().toISOString(),
              inviteVersion: res?.inviteVersion ?? (old.inviteVersion || 0) + 1,
            }
          : old
      );
      toast.success(i18n.t("toast.success.inviteRevoked"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.revokeInviteFailed"), { description: err.message });
    },
  });

  const joinViaInviteMutation = useMutation({
    mutationFn: (inviteCode) => groupApi.joinViaInvite(inviteCode),
    onSuccess: (res) => {
      if (res?.pendingApproval) {
        toast.info(i18n.t("toast.success.joinRequestSent", { name: res?.name || "group" }), {
          description: i18n.t("toast.success.joinRequestPendingDesc"),
        });
        return;
      }
      const joinedId = res?.id || res?._id;
      syncGroupCaches(joinedId);
      toast.success(i18n.t("toast.success.joinedGroup", { name: res?.name || "group" }));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.joinGroupFailed"), { description: err.message });
    },
  });

  const approveRequestMutation = useMutation({
    mutationFn: (userId) => groupApi.approveRequest(groupId, userId),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.groups.detail(groupId), updated);
      syncGroupCaches(groupId);
      toast.success(i18n.t("toast.success.joinRequestApproved"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.approveRequestFailed"), { description: err.message });
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: (userId) => groupApi.rejectRequest(groupId, userId),
    onSuccess: () => {
      syncGroupCaches(groupId);
      toast.success(i18n.t("toast.success.joinRequestDeclined"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.rejectRequestFailed"), { description: err.message });
    },
  });

  // 9. LEAVE & DELETE GROUP
  const leaveGroupMutation = useMutation({
    mutationFn: () => groupApi.leaveGroup(groupId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.groups.detail(groupId) });
      syncGroupCaches();
      chatStore.getState().setActiveChatId(null);
      toast.success(i18n.t("groups.toasts.leftGroup"));
      navigate(ROUTES.CHAT.BASE);
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.leaveGroupFailed"), { description: err.message });
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: () => groupApi.deleteGroup(groupId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.groups.detail(groupId) });
      syncGroupCaches();
      chatStore.getState().setActiveChatId(null);
      toast.success(i18n.t("groups.toasts.deletedGroup"));
      navigate(ROUTES.CHAT.BASE);
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.deleteGroupFailed"), { description: err.message });
    },
  });

  return {
    group,
    isLoading,
    isFetching,
    error,
    refetch,
    ...permissions,
    // Mutations
    createGroup: createGroupMutation.mutateAsync,
    isCreatingGroup: createGroupMutation.isPending,
    updateGroupInfo: updateGroupMutation.mutateAsync,
    isUpdatingGroup: updateGroupMutation.isPending,
    uploadGroupIcon: uploadIconMutation.mutateAsync,
    isUploadingIcon: uploadIconMutation.isPending,
    updateGroupSettings: updateSettingsMutation.mutateAsync,
    isUpdatingSettings: updateSettingsMutation.isPending,
    addMembers: addMembersMutation.mutateAsync,
    isAddingMembers: addMembersMutation.isPending,
    removeMember: removeMemberMutation.mutateAsync,
    promoteAdmin: promoteAdminMutation.mutateAsync,
    demoteAdmin: demoteAdminMutation.mutateAsync,
    transferOwnership: transferOwnershipMutation.mutateAsync,
    generateInviteLink: generateInviteMutation.mutateAsync,
    isGeneratingInvite: generateInviteMutation.isPending,
    revokeInviteLink: revokeInviteMutation.mutateAsync,
    joinViaInvite: joinViaInviteMutation.mutateAsync,
    approveRequest: approveRequestMutation.mutateAsync,
    rejectRequest: rejectRequestMutation.mutateAsync,
    leaveGroup: leaveGroupMutation.mutateAsync,
    isLeavingGroup: leaveGroupMutation.isPending,
    deleteGroup: deleteGroupMutation.mutateAsync,
    isDeletingGroup: deleteGroupMutation.isPending,
  };
}

export default useGroup;