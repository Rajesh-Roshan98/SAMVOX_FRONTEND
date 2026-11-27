/**
 * Protected Cross-Device Settings Hub (/settings)
 * Provides responsive tab navigation across Appearance, Privacy, Notifications,
 * Chats, Security, and Account/Storage panels.
 */

import { useState } from "react";
import {
  Palette,
  Shield,
  Bell,
  MessageSquare,
  Lock,
  UserCog,
} from "lucide-react";
import { ThemeSettings } from "@/features/settings/components/ThemeSettings";
import { PrivacySettings } from "@/features/settings/components/PrivacySettings";
import { NotificationSettings } from "@/features/settings/components/NotificationSettings";
import { ChatSettings } from "@/features/settings/components/ChatSettings";
import { SecuritySettings } from "@/features/settings/components/SecuritySettings";
import { AccountSettings } from "@/features/settings/components/AccountSettings";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { Skeleton } from "@/components/common/Skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { cn } from "@/utils/cn";

const SETTINGS_TABS = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "chat", label: "Chats & Media", icon: MessageSquare },
  { id: "security", label: "Security", icon: Lock },
  { id: "account", label: "Account & Data", icon: UserCog },
];

function SettingsPage() {
  const [activeTab, setActiveTab] = useState("appearance");

  const {
    settings,
    isLoading,
    error,
    refetch,
    updateAppearance,
    updatePrivacy,
    updateNotifications,
    updateChat,
    updateSecurity,
    updateDataStorage,
    resetSettings,
    isResetting,
    requestDataExport,
    isExportingData,
  } = useSettings();

  if (isLoading && !settings) {
    return (
      <div className="max-w-5xl mx-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-96 md:col-span-3 w-full rounded-2xl" />
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <ErrorState
          title="Unable to Load Settings"
          message={error.message || "Could not retrieve your workspace preferences."}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
          Workspace Settings
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          All changes synchronize automatically across your signed-in devices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Navigation Rail */}
        <nav
          aria-label="Settings sections"
          className="flex md:flex-col gap-1 overflow-x-auto p-1.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
        >
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors text-left",
                  isActive
                    ? "bg-[var(--brand-primary)] text-white shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Settings Panel */}
        <div className="md:col-span-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          {activeTab === "appearance" && (
            <ThemeSettings
              appearance={settings?.appearance}
              onUpdate={updateAppearance}
            />
          )}

          {activeTab === "privacy" && (
            <PrivacySettings
              privacy={settings?.privacy}
              onUpdate={updatePrivacy}
            />
          )}

          {activeTab === "notifications" && (
            <NotificationSettings
              notifications={settings?.notifications}
              onUpdate={updateNotifications}
            />
          )}

          {activeTab === "chat" && (
            <ChatSettings
              chat={settings?.chat}
              onUpdate={updateChat}
            />
          )}

          {activeTab === "security" && (
            <SecuritySettings
              security={settings?.security}
              onUpdate={updateSecurity}
            />
          )}

          {activeTab === "account" && (
            <AccountSettings
              dataAndStorage={settings?.dataAndStorage}
              isResetting={isResetting}
              isExportingData={isExportingData}
              onUpdateDataStorage={updateDataStorage}
              onRequestExport={requestDataExport}
              onResetSettings={resetSettings}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;