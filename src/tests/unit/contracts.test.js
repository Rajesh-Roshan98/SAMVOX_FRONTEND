/**
 * Backend-Frontend Contract & Error Normalizer Verification Suite
 * Validates API endpoints, TanStack Query key factories, Socket events, and errorHandler behavior.
 */

import { describe, it, expect } from "vitest";
import { API_ENDPOINTS, HTTP_STATUS } from "@/constants/apiConstants";
import { queryKeys } from "@/constants/queryKeys";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { parseApiError } from "@/utils/errorHandler";

describe("Backend-Frontend Contract Parity", () => {
  it("exposes valid REST endpoint paths across all domain slices", () => {
    expect(API_ENDPOINTS.AUTH.LOGIN).toContain("/auth/login");
    expect(API_ENDPOINTS.PROFILE.ME).toContain("/profile/me");
    expect(API_ENDPOINTS.CHATS.BASE).toContain("/chats");
    expect(API_ENDPOINTS.GROUPS.BASE).toContain("/groups");
    expect(API_ENDPOINTS.SETTINGS.BASE).toContain("/settings");
    expect(API_ENDPOINTS.NOTIFICATIONS.BASE).toContain("/notifications");
    expect(API_ENDPOINTS.SESSIONS.BASE).toContain("/sessions");
  });

  it("generates deterministic hierarchical TanStack Query keys", () => {
    const groupId = "6740a1b2c3d4e5f60718293b";
    expect(queryKeys.profile.me()).toEqual(["profile", "me"]);
    expect(queryKeys.settings.me()).toEqual(["settings", "details"]);
    expect(queryKeys.settings.details()).toEqual(["settings", "details"]);
    expect(queryKeys.groups.detail(groupId)).toEqual(["groups", "detail", groupId]);
    expect(queryKeys.notifications.unreadCount()).toEqual([
      "notifications",
      "unread-count",
    ]);
  });

  it("defines canonical Socket.IO presence, message, group, settings, and notification events", () => {
    expect(SOCKET_EVENTS.USER_ONLINE).toBe("user:online");
    expect(SOCKET_EVENTS.USER_OFFLINE).toBe("user:offline");
    expect(SOCKET_EVENTS.MESSAGE_RECEIVED).toBe("message:receive");
    expect(SOCKET_EVENTS.MESSAGE_EDITED).toBe("message:edited");
    expect(SOCKET_EVENTS.MESSAGE_DELETED).toBe("message:deleted");
    expect(SOCKET_EVENTS.MESSAGE_REACTION).toBe("message:reaction");
    expect(SOCKET_EVENTS.SESSION_REVOKED).toBe("session:revoked");
    expect(SOCKET_EVENTS.SETTINGS_UPDATED).toBe("settings:updated");
    expect(SOCKET_EVENTS.NOTIFICATION_NEW).toBe("notification:new");
    expect(SOCKET_EVENTS.NOTIFICATION_READ).toBe("notification:read");
    expect(SOCKET_EVENTS.NOTIFICATION_DELETED).toBe("notification:deleted");
    expect(SOCKET_EVENTS.NOTIFICATION_COUNT_UPDATED).toBe("notification:count_updated");
  });
});

describe("Unified Error Normalizer (parseApiError)", () => {
  it("extracts live backend errorCode, message, status, and requestId from HTTP errors", () => {
    const axiosHttpError = {
      isAxiosError: true,
      response: {
        status: HTTP_STATUS.UNAUTHORIZED,
        headers: { "x-request-id": "req-abc-123" },
        data: {
          errorCode: "AUTH_007",
          message: "Invalid email or password.",
        },
      },
    };

    const parsed = parseApiError(axiosHttpError);
    expect(parsed._isParsedApiError).toBe(true);
    expect(parsed.status).toBe(401);
    expect(parsed.code).toBe("AUTH_007");
    expect(parsed.message).toBe(
      "Your session has expired. Please sign in again."
    );
    expect(parsed.requestId).toBe("req-abc-123");
  });

  it("does NOT label local client JS errors as SERVICE_UNREACHABLE", () => {
    const localClientError = new Error("No refresh token available");
    const parsed = parseApiError(localClientError);

    expect(parsed._isParsedApiError).toBe(true);
    expect(parsed.code).toBe("CLIENT_AUTH_MISSING");
    expect(parsed.code).not.toBe("SERVICE_UNREACHABLE");
  });

  it("labels genuine Axios network transport failures as SERVICE_UNREACHABLE", () => {
    const networkDropError = {
      isAxiosError: true,
      request: {},
      message: "Network Error",
    };

    const parsed = parseApiError(networkDropError);
    expect(parsed.code).toBe("SERVICE_UNREACHABLE");
    expect(parsed.status).toBe(0);
  });

  it("sanitizes raw database/runtime stack messages into safe user copy", () => {
    const leakyMongoError = {
      isAxiosError: true,
      response: {
        status: 500,
        data: {
          errorCode: "INTERNAL_SERVER_ERROR",
          message: "E11000 duplicate key error collection: samvox.users",
        },
      },
    };

    const parsed = parseApiError(leakyMongoError);
    expect(parsed.message).not.toContain("E11000");
    expect(parsed.message).toBe(
      "Something went wrong on our end. Please try again shortly."
    );
  });
});