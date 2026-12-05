/**
 * Sidebar Search & Filter Pills
 * Filters active conversations by text query and category tabs (All, Unread, Groups, Archived).
 */

import { useTranslation } from "react-i18next";
import { SearchInput } from "@/components/common/SearchInput";
import { chatStore } from "../store/chatStore";
import { cn } from "@/utils/cn";

const FILTER_TABS = [
  { id: "all", labelKey: "chat.sidebar.filters.all" },
  { id: "unread", labelKey: "chat.sidebar.filters.unread" },
  { id: "groups", labelKey: "chat.sidebar.filters.groups" },
  { id: "archived", labelKey: "chat.sidebar.filters.archived" },
];

export function ChatSearch({ unreadTotal = 0, archivedCount = 0 }) {
  const { t } = useTranslation();
  const searchQuery = chatStore((state) => state.searchQuery);
  const setSearchQuery = chatStore((state) => state.setSearchQuery);
  const activeFilter = chatStore((state) => state.activeFilter);
  const setActiveFilter = chatStore((state) => state.setActiveFilter);

  return (
    <div className="px-3 pt-2 pb-2.5 space-y-2.5 border-b border-[var(--border-subtle)]">
      <SearchInput
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onClear={() => setSearchQuery("")}
        placeholder={t("chat.sidebar.searchPlaceholder")}
      />

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {FILTER_TABS.map((tab) => {
          // Hide Archived pill unless user has archived chats or currently selected it
          if (tab.id === "archived" && archivedCount === 0 && activeFilter !== "archived") {
            return null;
          }

          const isSelected = activeFilter === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap",
                isSelected
                  ? "bg-[var(--brand-primary)] text-white shadow-xs"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <span>{t(tab.labelKey)}</span>
              {tab.id === "unread" && unreadTotal > 0 && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[10px] font-bold",
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]"
                  )}
                >
                  {unreadTotal}
                </span>
              )}
              {tab.id === "archived" && archivedCount > 0 && (
                <span className="text-[10px] opacity-80">({archivedCount})</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ChatSearch;