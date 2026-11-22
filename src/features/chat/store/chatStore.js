/**
 * Client-Only Chat Workspace Store (Zustand)
 * Tracks active conversation selection, sidebar filter tabs, search query,
 * and unsent message drafts per conversation.
 */

import { create } from "zustand";

export const chatStore = create((set) => ({
  activeChatId: null,
  activeFilter: "all", // "all" | "unread" | "groups" | "archived"
  searchQuery: "",
  drafts: {}, // { [chatId]: string }
  typingByChat: {}, // { [chatId]: Array<{ userId, name }> }

  setActiveChatId: (chatId) => set({ activeChatId: chatId || null }),

  setActiveFilter: (filter) => set({ activeFilter: filter || "all" }),

  setSearchQuery: (query) => set({ searchQuery: query ?? "" }),

  setDraft: (chatId, text) => {
    if (!chatId) return;
    set((state) => ({
      drafts: {
        ...state.drafts,
        [chatId]: text,
      },
    }));
  },

  clearDraft: (chatId) => {
    if (!chatId) return;
    set((state) => {
      const nextDrafts = { ...state.drafts };
      delete nextDrafts[chatId];
      return { drafts: nextDrafts };
    });
  },

  setChatTypingUsers: (chatId, users) => {
    if (!chatId) return;
    set((state) => ({
      typingByChat: {
        ...state.typingByChat,
        [chatId]: users,
      },
    }));
  },

  resetChatState: () =>
    set({
      activeChatId: null,
      activeFilter: "all",
      searchQuery: "",
      drafts: {},
      typingByChat: {},
    }),
}));

export default chatStore;