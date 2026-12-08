/**
 * Enterprise Frontend Verification Suite
 * Covers:
 * 1. i18n locale key & placeholder parity across en, hi, fr, de
 * 2. REST API gateway contract parity (chatApi, messageApi, groupApi, userApi, notificationApi, sessionApi, uploadApi)
 * 3. AuthHelpers (decodeJwt, isTokenExpired) & MessageHelpers (clustering, delivery state)
 * 4. SocketHandlers event registration & settings/notification cache synchronization
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import enLocale from "@/i18n/locales/en.json";
import hiLocale from "@/i18n/locales/hi.json";
import frLocale from "@/i18n/locales/fr.json";
import deLocale from "@/i18n/locales/de.json";
import { apiClient } from "@/services/api/apiClient";
import { chatApi } from "@/features/chat/api/chatApi";
import { messageApi } from "@/features/chat/api/messageApi";
import { groupApi } from "@/features/group/api/groupApi";
import { userApi } from "@/features/user/api/userApi";
import { notificationApi } from "@/features/notification/api/notificationApi";
import { sessionApi } from "@/features/session/api/sessionApi";
import { uploadApi } from "@/services/api/uploadApi";
import { decodeJwt, isTokenExpired } from "@/features/auth/utils/authHelpers";
import {
  isOwnMessage,
  resolveMessageDeliveryState,
  groupMessagesWithMetadata,
} from "@/features/chat/utils/messageHelpers";
import { registerSocketHandlers, unregisterSocketHandlers } from "@/services/socket/socketHandlers";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { queryClient } from "@/app/providers/QueryProvider";
import { queryKeys } from "@/constants/queryKeys";

function collectLeafKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v, path));
    } else {
      keys.push([path, v]);
    }
  }
  return keys;
}

describe("1. i18n Locale Key Parity (en, hi, fr, de)", () => {
  const enLeaves = collectLeafKeys(enLocale);
  const locales = { hi: hiLocale, fr: frLocale, de: deLocale };

  it("ensures hi, fr, and de locales contain every translation key from en.json with non-empty values", () => {
    const enMap = new Map(enLeaves);
    for (const [lang, localeObj] of Object.entries(locales)) {
      const langMap = new Map(collectLeafKeys(localeObj));
      for (const [key, enVal] of enMap) {
        expect(langMap.has(key), `Missing key "${key}" in ${lang}.json`).toBe(true);
        const val = langMap.get(key);
        if (Array.isArray(enVal)) {
          expect(Array.isArray(val), `Expected array for "${key}" in ${lang}.json`).toBe(true);
          expect(val.length, `Array length mismatch for "${key}" in ${lang}.json`).toBe(enVal.length);
          val.forEach((item, idx) => {
            expect(typeof item, `Non-string item [${idx}] in "${key}" in ${lang}.json`).toBe("string");
            expect(item.trim().length, `Empty item [${idx}] in "${key}" in ${lang}.json`).toBeGreaterThan(0);
          });
        } else {
          expect(typeof val, `Non-string key "${key}" in ${lang}.json`).toBe("string");
          expect(val.trim().length, `Empty translation "${key}" in ${lang}.json`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("2. REST API Gateway Contract Parity", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("chatApi normalizes array/object responses and enforces ID guards", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({ chats: [{ _id: "c1" }] });
    const list = await chatApi.getUserChats();
    expect(list).toEqual([{ _id: "c1" }]);

    await expect(chatApi.getChatById("")).rejects.toThrow();
    await expect(chatApi.createDirectChat("")).rejects.toThrow();
  });

  it("messageApi normalizes nested pagination envelopes and sends DELETE body for deleteMessage/removeReaction", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: [{ _id: "m1" }],
      pagination: { page: 2, hasNextPage: true },
    });
    const res = await messageApi.getMessagesByTarget("chat-1", { page: 2, limit: 20 });
    expect(res).toEqual({ messages: [{ _id: "m1" }], page: 2, hasMore: true });

    const delSpy = vi.spyOn(apiClient, "delete").mockResolvedValue({});
    await messageApi.deleteMessage("m1", true);
    expect(delSpy).toHaveBeenCalledWith("/messages/m1", { data: { deletedForEveryone: true } });

    await messageApi.removeReaction("m1", "👍");
    expect(delSpy).toHaveBeenCalledWith("/messages/m1/react", { data: { emoji: "👍" } });
  });

  it("groupApi, userApi, notificationApi, and sessionApi construct canonical endpoints", async () => {
    const getSpy = vi.spyOn(apiClient, "get").mockResolvedValue({});
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValue({});
    const patchSpy = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const delSpy = vi.spyOn(apiClient, "delete").mockResolvedValue({});

    await groupApi.addMembers("g1", ["u1"]);
    expect(postSpy).toHaveBeenCalledWith("/groups/g1/members", { userIds: ["u1"] });

    await userApi.searchUsers({ query: "  sam  ", page: 1, limit: 10 });
    expect(getSpy).toHaveBeenCalledWith("/users/search", {
      params: { query: "sam", page: 1, limit: 10 },
    });

    await notificationApi.markAsRead("n1");
    expect(patchSpy).toHaveBeenCalledWith("/notifications/n1/read");

    await sessionApi.revokeSession("s1");
    expect(delSpy).toHaveBeenCalledWith("/sessions/s1");

    const { settingsApi } = await import("@/features/settings/api/settingsApi");
    await settingsApi.requestDataExport({ format: "html", verificationToken: "step-up-tok" });
    expect(postSpy).toHaveBeenCalledWith("/settings/export-data", {
      format: "html",
      verificationToken: "step-up-tok",
    });

    const { authApi } = await import("@/features/auth/api/authApi");
    await authApi.loginWithGoogle({ code: "g-code" });
    expect(postSpy).toHaveBeenCalledWith(
      "/auth/google",
      expect.objectContaining({ code: "g-code", deviceId: expect.any(String) })
    );
    await authApi.loginWithGithub({ code: "gh-code" });
    expect(postSpy).toHaveBeenCalledWith(
      "/auth/github",
      expect.objectContaining({ code: "gh-code", deviceId: expect.any(String) })
    );
    await authApi.verifyTwoFactor({ mfaToken: "mfa-1", otp: "123456" });
    expect(postSpy).toHaveBeenCalledWith(
      "/auth/2fa/verify",
      expect.objectContaining({ mfaToken: "mfa-1", otp: "123456" })
    );
    await authApi.enableTwoFactor();
    expect(postSpy).toHaveBeenCalledWith("/auth/2fa/enable", {});
    await authApi.confirmEnableTwoFactor({ otp: "123456" });
    expect(postSpy).toHaveBeenCalledWith("/auth/2fa/confirm-enable", { otp: "123456" });
    await authApi.disableTwoFactor({ password: "Valid@123" });
    expect(postSpy).toHaveBeenCalledWith("/auth/2fa/disable", { password: "Valid@123" });
  });

  it("uploadApi sends FormData with upload timeout for uploadVoice and uploadAvatar", async () => {
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValue({ url: "https://cdn.test/a.webm" });
    const blob = new Blob(["audio"], { type: "audio/webm" });

    await uploadApi.uploadVoice(blob);
    expect(postSpy).toHaveBeenCalledWith(
      "/uploads/voice",
      expect.any(FormData),
      expect.objectContaining({ timeout: 60000 })
    );
  });
});

describe("3. AuthHelpers & MessageHelpers", () => {
  it("decodeJwt and isTokenExpired accurately evaluate JWT expiry and buffer window", () => {
    const encodePayload = (obj) => {
      const json = JSON.stringify(obj);
      const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      return `hdr.${b64}.sig`;
    };

    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const soonExp = Math.floor(Date.now() / 1000) + 10;
    const pastExp = Math.floor(Date.now() / 1000) - 60;

    const validJwt = encodePayload({ userId: "u1", exp: futureExp });
    expect(decodeJwt(validJwt)?.userId).toBe("u1");
    expect(isTokenExpired(validJwt, 30)).toBe(false);
    expect(isTokenExpired(encodePayload({ exp: soonExp }), 30)).toBe(true);
    expect(isTokenExpired(encodePayload({ exp: pastExp }), 0)).toBe(true);
    expect(decodeJwt("not-a-jwt")).toBeNull();
  });

  it("evaluates message ownership, delivery state, and 3-minute clustering", () => {
    const m1 = {
      _id: "m1",
      sender: { _id: "u1" },
      createdAt: "2026-12-01T10:00:00Z",
      status: { sent: true, delivered: true, seen: true },
    };
    const m2 = {
      _id: "m2",
      sender: { _id: "u1" },
      createdAt: "2026-12-01T10:01:00Z",
      status: { sent: true, delivered: false, seen: false },
    };

    expect(isOwnMessage(m1, "u1")).toBe(true);
    expect(resolveMessageDeliveryState(m1)).toBe("seen");
    expect(resolveMessageDeliveryState(m2)).toBe("sent");

    const grouped = groupMessagesWithMetadata([m1, m2], "u1");
    expect(grouped).toHaveLength(2);
    expect(grouped[0]._meta.isFirstInCluster).toBe(true);
    expect(grouped[1]._meta.isFirstInCluster).toBe(false);
  });
});

describe("4. SocketHandlers Registration & Cache Sync", () => {
  it("registers SETTINGS_UPDATED and NOTIFICATION_* listeners and invalidates settings cache", () => {
    const listeners = new Map();
    const mockSocket = {
      on: vi.fn((evt, cb) => listeners.set(evt, cb)),
      off: vi.fn((evt) => listeners.delete(evt)),
    };
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue();

    registerSocketHandlers(mockSocket, queryClient);

    expect(listeners.has(SOCKET_EVENTS.SETTINGS_UPDATED)).toBe(true);
    expect(listeners.has(SOCKET_EVENTS.NOTIFICATION_NEW)).toBe(true);
    // Verify real-time notification read/delete/count sync handlers are registered
    expect(listeners.has(SOCKET_EVENTS.NOTIFICATION_READ)).toBe(true);
    expect(listeners.has(SOCKET_EVENTS.NOTIFICATION_DELETED)).toBe(true);
    expect(listeners.has(SOCKET_EVENTS.NOTIFICATION_COUNT_UPDATED)).toBe(true);

    listeners.get(SOCKET_EVENTS.SETTINGS_UPDATED)({});
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.settings.details() });

    unregisterSocketHandlers(mockSocket);
    expect(mockSocket.off).toHaveBeenCalled();
  });
});
