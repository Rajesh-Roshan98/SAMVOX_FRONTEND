/**
 * Optimistic Cross-Device User Settings Hook
 * Caches /api/v1/settings, performs instant optimistic section patches with rollback,
 * and synchronizes server appearance.theme with local ThemeProvider.
 */

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsApi } from "../api/settingsApi";
import { authStore } from "@/features/auth/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { queryKeys } from "@/constants/queryKeys";

const SECTION_API_MAP = {
  privacy: settingsApi.updatePrivacy,
  notifications: settingsApi.updateNotifications,
  chat: settingsApi.updateChat,
  appearance: settingsApi.updateAppearance,
  security: settingsApi.updateSecurity,
  dataAndStorage: settingsApi.updateDataStorage,
};

export function useSettings() {
  const queryClient = useQueryClient();
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const { setTheme } = useTheme();

  // 1. FETCH COMPLETE USER SETTINGS
  const {
    data: rawSettings,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.settings.details(),
    queryFn: () => settingsApi.getUserSettings(),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  const settings = rawSettings?.settings || rawSettings || null;

  // Keep client ThemeProvider synchronized when server appearance.theme loads
  useEffect(() => {
    const serverTheme = settings?.appearance?.theme;
    if (serverTheme && ["light", "dark", "system"].includes(serverTheme)) {
      setTheme?.(serverTheme);
    }
  }, [settings?.appearance?.theme, setTheme]);

  // 2. OPTIMISTIC ATOMIC SECTION MUTATION
  const updateSectionMutation = useMutation({
    mutationFn: async ({ section, payload }) => {
      const apiFn = SECTION_API_MAP[section];
      if (!apiFn) throw new Error(`Unknown settings section: ${section}`);
      return apiFn(payload);
    },
    onMutate: async ({ section, payload }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.settings.details() });
      const previousSettings = queryClient.getQueryData(queryKeys.settings.details());

      // Apply immediate optimistic update to the target section
      queryClient.setQueryData(queryKeys.settings.details(), (old) => {
        if (!old) return old;
        const currentDoc = old.settings || old;
        const nextDoc = {
          ...currentDoc,
          [section]: {
            ...(currentDoc[section] || {}),
            ...payload,
          },
        };
        return old.settings ? { ...old, settings: nextDoc } : nextDoc;
      });

      if (section === "appearance" && payload?.theme) {
        setTheme?.(payload.theme);
      }

      return { previousSettings };
    },
    onSuccess: (updatedSectionData, { section }) => {
      // Merge canonical mapped section response returned by backend
      if (updatedSectionData && typeof updatedSectionData === "object") {
        queryClient.setQueryData(queryKeys.settings.details(), (old) => {
          if (!old) return old;
          const currentDoc = old.settings || old;
          const nextDoc = {
            ...currentDoc,
            [section]: {
              ...(currentDoc[section] || {}),
              ...updatedSectionData,
            },
          };
          return old.settings ? { ...old, settings: nextDoc } : nextDoc;
        });
      }
    },
    onError: (err, _vars, context) => {
      if (context?.previousSettings) {
        queryClient.setQueryData(queryKeys.settings.details(), context.previousSettings);
      }
      toast.error("Failed to Save Setting", { description: err.message });
    },
  });

  // 3. RESET ALL SETTINGS TO DEFAULTS
  const resetSettingsMutation = useMutation({
    mutationFn: () => settingsApi.resetSettings(),
    onSuccess: (resetDoc) => {
      queryClient.setQueryData(queryKeys.settings.details(), resetDoc);
      const defaultTheme = resetDoc?.appearance?.theme || "system";
      setTheme?.(defaultTheme);
      toast.success("Settings restored to defaults");
    },
    onError: (err) => {
      toast.error("Reset Failed", { description: err.message });
    },
  });

  // 4. REQUEST GDPR DATA EXPORT
  const exportDataMutation = useMutation({
    mutationFn: (format = "json") => settingsApi.requestDataExport(format),
    onSuccess: (res) => {
      toast.success("Data Export Requested", {
        description:
          res?.message ||
          "Your archive is being prepared and will be sent to your registered email.",
      });
    },
    onError: (err) => {
      toast.error("Data Export Unavailable", { description: err.message });
    },
  });

  return {
    settings,
    isLoading,
    isFetching,
    error,
    refetch,
    updatePrivacy: (payload) =>
      updateSectionMutation.mutateAsync({ section: "privacy", payload }),
    updateNotifications: (payload) =>
      updateSectionMutation.mutateAsync({ section: "notifications", payload }),
    updateChat: (payload) =>
      updateSectionMutation.mutateAsync({ section: "chat", payload }),
    updateAppearance: (payload) =>
      updateSectionMutation.mutateAsync({ section: "appearance", payload }),
    updateSecurity: (payload) =>
      updateSectionMutation.mutateAsync({ section: "security", payload }),
    updateDataStorage: (payload) =>
      updateSectionMutation.mutateAsync({ section: "dataAndStorage", payload }),
    isSavingSection: updateSectionMutation.isPending,
    resetSettings: resetSettingsMutation.mutateAsync,
    isResetting: resetSettingsMutation.isPending,
    requestDataExport: exportDataMutation.mutateAsync,
    isExportingData: exportDataMutation.isPending,
  };
}

export default useSettings;