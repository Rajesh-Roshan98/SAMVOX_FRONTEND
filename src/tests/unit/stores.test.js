/**
 * Zustand Client State Verification Suite
 * Verifies authStore session lifecycle and chatStore active conversation/draft buffers.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { authStore } from "@/features/auth/store/authStore";
import { chatStore } from "@/features/chat/store/chatStore";

describe("authStore State Lifecycle", () => {
  beforeEach(() => {
    authStore.getState().logout();
  });

  it("hydrates tokens and user identity on sign-in", () => {
    const mockUser = {
      id: "6740a1b2c3d4e5f60718293c",
      name: "Rajesh Roshan",
      username: "rajesh_roshan",
      email: "rajesh@example.com",
    };

    authStore.getState().setTokens("access.jwt.token", "refresh.jwt.token");
    authStore.getState().setUser(mockUser);

    const state = authStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe("access.jwt.token");
    expect(state.refreshToken).toBe("refresh.jwt.token");
    expect(state.user?.username).toBe("rajesh_roshan");
  });

  it("wipes tokens, user profile, and authentication flags on logout", () => {
    authStore.getState().setTokens("token-a", "token-b");
    authStore.getState().setUser({ id: "123", name: "Test" });

    authStore.getState().logout();

    const state = authStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.user).toBeNull();
  });

  it("hydrates complete session via setAuth, preserves refreshToken on null update, and merges user fields", () => {
    authStore.getState().setAuth({
      user: { id: "u1", name: "Sam", username: "sam" },
      tokens: { accessToken: "acc-1", refreshToken: "ref-1" },
      session: { id: "sess-1" },
    });

    expect(authStore.getState().isAuthenticated).toBe(true);
    expect(authStore.getState().sessionId).toBe("sess-1");

    authStore.getState().setTokens("acc-2", null);
    expect(authStore.getState().accessToken).toBe("acc-2");
    expect(authStore.getState().refreshToken).toBe("ref-1");

    authStore.getState().setUser({ bio: "Updated bio" });
    expect(authStore.getState().user).toMatchObject({
      id: "u1",
      name: "Sam",
      bio: "Updated bio",
    });

    authStore.getState().setInitializing(false);
    authStore.getState().setClientOffline(true);
    authStore.getState().setServerUnreachable(true);
    expect(authStore.getState().isInitializing).toBe(false);
    expect(authStore.getState().isClientOffline).toBe(true);
    expect(authStore.getState().isServerUnreachable).toBe(true);
  });
});

describe("chatStore State Management", () => {
  beforeEach(() => {
    chatStore.getState().resetChatState();
  });

  it("tracks activeChatId and per-chat draft buffers cleanly", () => {
    const chatId = "6740a1b2c3d4e5f60718293d";

    chatStore.getState().setActiveChatId(chatId);
    expect(chatStore.getState().activeChatId).toBe(chatId);

    chatStore.getState().setDraft(chatId, "Hello team!");
    expect(chatStore.getState().drafts[chatId]).toBe("Hello team!");

    chatStore.getState().setActiveChatId(null);
    expect(chatStore.getState().activeChatId).toBeNull();
  });
});