/**
 * Audit Suite: Frontend API Contracts, Stores & Utilities
 * Verifies real API endpoint construction, store lifecycles, and helper contracts.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { API_ENDPOINTS } from "@/constants/apiConstants";
import { profileApi } from "@/features/profile/api/profileApi";
import { settingsApi } from "@/features/settings/api/settingsApi";
import { uploadApi } from "@/services/api/uploadApi";
import { apiClient } from "@/services/api/apiClient";
import { chatStore } from "@/features/chat/store/chatStore";
import { validators } from "@/utils/validators";

describe("Frontend API Endpoint Contracts", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("profileApi constructs valid /profile/* URLs without undefined segments", async () => {
    const patchSpy = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const deleteSpy = vi.spyOn(apiClient, "delete").mockResolvedValue({});
    const getSpy = vi.spyOn(apiClient, "get").mockResolvedValue({});

    await profileApi.updateProfile({ name: "Sam Vox" });
    await profileApi.deleteAvatar();
    await profileApi.getUserProfileByUsername("samvox");

    expect(patchSpy.mock.calls[0][0]).toBe(API_ENDPOINTS.PROFILE.UPDATE);
    expect(patchSpy.mock.calls[0][0]).not.toContain("undefined");
    expect(deleteSpy.mock.calls[0][0]).toBe(API_ENDPOINTS.PROFILE.AVATAR);
    expect(deleteSpy.mock.calls[0][0]).not.toContain("undefined");
    expect(getSpy.mock.calls[0][0]).toBe(API_ENDPOINTS.PROFILE.BY_USERNAME("samvox"));
    expect(getSpy.mock.calls[0][0]).not.toContain("undefined");
  });

  it("settingsApi calls canonical /settings/* endpoints", async () => {
    const getSpy = vi.spyOn(apiClient, "get").mockResolvedValue({});
    const patchSpy = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValue({});

    await settingsApi.getUserSettings();
    await settingsApi.updateAppearance({ language: "hi" });
    await settingsApi.updatePrivacy({ readReceipts: false });
    await settingsApi.resetSettings();

    expect(getSpy).toHaveBeenCalledWith("/settings");
    expect(patchSpy).toHaveBeenCalledWith("/settings/appearance", { language: "hi" });
    expect(patchSpy).toHaveBeenCalledWith("/settings/privacy", { readReceipts: false });
    expect(postSpy).toHaveBeenCalledWith("/settings/reset", { confirmReset: true });
  });

  it("uploadApi exposes uploadVoice for voice note uploads", () => {
    expect(typeof uploadApi.uploadVoice).toBe("function");
    expect(typeof uploadApi.uploadAvatar).toBe("function");
    expect(typeof uploadApi.uploadCover).toBe("function");
    expect(typeof uploadApi.uploadChatMedia).toBe("function");
  });
});

describe("chatStore State Lifecycle", () => {
  beforeEach(() => {
    chatStore.getState().resetChatState?.();
  });

  it("sets and clears active chat, drafts, and typing users cleanly", () => {
    const store = chatStore.getState();
    store.setActiveChatId("chat-1");
    expect(chatStore.getState().activeChatId).toBe("chat-1");

    store.setDraft("chat-1", "Hello draft");
    expect(chatStore.getState().drafts["chat-1"]).toBe("Hello draft");
    store.clearDraft("chat-1");
    expect(chatStore.getState().drafts["chat-1"]).toBeUndefined();

    store.setChatTypingUsers("chat-1", [{ userId: "user-2", name: "User 2" }]);
    expect(chatStore.getState().typingByChat["chat-1"]).toHaveLength(1);

    store.setChatTypingUsers("chat-1", []);
    expect(chatStore.getState().typingByChat["chat-1"]).toEqual([]);
  });
});

describe("Auth & Profile Input Validators", () => {
  it("enforces password complexity bounds (8-16 chars, letter, digit, special)", () => {
    expect(validators.validatePassword("Valid@123").isValid).toBe(true);
    expect(validators.validatePassword("short1!").isValid).toBe(false);
    expect(validators.validatePassword("TooLongPassword@12345").isValid).toBe(false);
    expect(validators.validatePassword("NoSpecial123").isValid).toBe(false);
  });

  it("validates email and full name formats", () => {
    expect(validators.validateEmail("user@example.com").isValid).toBe(true);
    expect(validators.validateEmail("invalid-email").isValid).toBe(false);
    expect(validators.validateName("Sam Vox").isValid).toBe(true);
    expect(validators.validateName("A").isValid).toBe(false);
  });
});
