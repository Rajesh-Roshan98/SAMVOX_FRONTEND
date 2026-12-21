# SAMVOX — Frontend / Backend Integration Guide

> **SAMVOX** (*Samvaad* + *Vox*) — *Where Conversations Connect.*

This document explains how `SAMVOX_FRONTEND` communicates with `SAMVOX_BACKEND` over REST and WebSockets, manages authentication and CSRF tokens, handles multipart uploads, and synchronizes real-time events into the client cache.

> For server-side endpoint schemas, error codes, and socket handlers, refer to `docs/api.docs.md` and `docs/socket.docs.md` in `SAMVOX_BACKEND`.

---

## Table of Contents

1. [Base URL & Environment Resolution](#1-base-url--environment-resolution)
2. [HTTP Client, Device Headers & CSRF Protection](#2-http-client-device-headers--csrf-protection)
3. [Authentication & Mutex-Locked Token Refresh](#3-authentication--mutex-locked-token-refresh)
4. [Error Normalization & Maintenance Handling](#4-error-normalization--maintenance-handling)
5. [Multipart Media Uploads](#5-multipart-media-uploads)
6. [Socket.IO Client Lifecycle & Cache Sync](#6-socketio-client-lifecycle--cache-sync)

---

## 1. Base URL & Environment Resolution

`src/constants/apiConstants.js` derives both the root server URL and REST API base URL from `VITE_API_BASE_URL` (defaulting to `http://localhost:5000`):

* `SERVER_ROOT_URL`: Normalized origin without trailing slashes or `/api/v1` (used for Socket.IO connections).
* `API_BASE_URL`: `${SERVER_ROOT_URL}/api/v1` (used as the Axios `baseURL`).

---

## 2. HTTP Client, Device Headers & CSRF Protection

All REST requests pass through the canonical `apiClient` instance in `src/services/api/apiClient.js` (`withCredentials: true`, default timeout `15000ms`):

1. **Device Identification:** Every outgoing request attaches `x-device-id` (a persistent client UUID) and `x-device-name` from `src/services/storage/deviceStorage.js`.
2. **Bearer Authentication:** If `authStore.getState().accessToken` is present, `Authorization: Bearer <accessToken>` is attached.
3. **Double-Submit CSRF Protection:** For mutating HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), the request interceptor reads the CSRF token from `__Host-XSRF-TOKEN` (production) or `XSRF-TOKEN` (development) cookies, falling back to an in-memory token (`inMemoryCsrfToken`) for cross-origin deployments where `document.cookie` cannot read backend cookies.
4. **Cold-Boot CSRF Bootstrap:** If no CSRF token is available before a mutating request, `bootstrapCsrf()` calls `GET /api/v1/csrf-token` first. Whenever login, email verification, or token refresh responses return a rotated `csrfToken`, `apiClient` updates `inMemoryCsrfToken`.

---

## 3. Authentication & Mutex-Locked Token Refresh

* **In-Memory Tokens:** `authStore` holds `accessToken` and `refreshToken` strictly in RAM. On page reload, `src/main.jsx` calls `POST /api/v1/auth/refresh-token` with `withCredentials: true` and `deviceId` to silently restore the session.
* **401 Interception (`src/services/api/refreshToken.js`):** When a protected request fails with `401` (excluding `/auth/login`, `/auth/register`, and `/auth/refresh-token`), `handleTokenRefresh` coordinates a single refresh cycle:
  * Concurrent failed requests are queued in `failedQueue` and replayed once the new `accessToken` resolves.
  * Uses `navigator.locks.request("samvox-token-refresh", ...)` when available to prevent simultaneous refresh requests across browser tabs (which would otherwise trigger backend token-family theft revocation).
  * Updates `authStore` and calls `socketClient.updateAuthToken(newAccessToken)` so the WebSocket handshake stays current.

---

## 4. Error Normalization & Maintenance Handling

* **Response Unwrapping:** `apiClient` unwraps `response.data.data` when present so feature APIs receive the domain payload directly.
* **Error Parsing (`src/utils/errorHandler.js`):** Backend errors (`{ success, message, errorCode, errors }`) and network/timeout failures are normalized with `parseApiError`, mapping backend error codes (such as `SYS_001` maintenance mode, `SYS_002` rate limits, `AUTH_*` codes) and HTTP status fallback messages.

---

## 5. Multipart Media Uploads

`src/services/api/uploadApi.js` sends `FormData` payloads with a `60000ms` timeout and `onUploadProgress` percentage callbacks using the exact multipart field names expected by the backend:

| Upload Method | Endpoint | Multipart Field Key |
| :--- | :--- | :--- |
| `uploadAvatar` | `POST /api/v1/uploads/avatar` | `avatar` |
| `uploadCover` | `POST /api/v1/uploads/cover` | `coverImage` |
| `uploadChatMedia` | `POST /api/v1/uploads/chat-media` | `media` |
| `uploadVoice` | `POST /api/v1/uploads/voice` | `voiceNote` |
| `uploadDocument` | `POST /api/v1/uploads/attachment` | `document` |
| `uploadGroupIcon` | `POST /api/v1/uploads/group-avatar/:groupId` | `groupIcon` |
| `uploadMultipleMedia` | `POST /api/v1/uploads/multiple` | `mediaFiles` |
| `uploadEncryptedMedia` | `POST /api/v1/uploads/encrypted-media` | `media` (`application/octet-stream`) |

---

## 6. Socket.IO Client Lifecycle & Cache Sync

* **Connection Management (`SocketProvider.jsx` & `socketClient.js`):** Connects automatically when `isAuthenticated`, `accessToken`, and `isOnline` are all truthy. Passes `auth: { token, deviceId }` in the Socket.IO handshake with `transports: ["websocket", "polling"]` and `withCredentials: true`.
* **Reconnection (`reconnectManager.js`):** Tracks `connected`, `connecting`, `reconnecting`, and `disconnected` states with exponential backoff (`reconnectionAttempts: 10`, `1000ms`–`10000ms`).
* **Cache Synchronization (`socketHandlers.js`):** Listens to canonical events defined in `src/constants/socketEvents.js` (and synchronized at boot from `GET /api/v1/config/client`) and updates TanStack React Query caches and Zustand stores directly for presence (`user:online`, `user:offline`), messages (`message:receive`, `message:edited`, `message:deleted`, `message:reaction`, `message:seen`, `message:delivered`), typing, groups, sessions (`session:revoked`, `session:all_revoked`), settings, and notifications (`notification:new`, `notification:count_updated`).

---

## 7. Server Health Polling & E2EE Key Sync

* **Cold-Start Wakeup (`src/hooks/useServerHealth.js`):** When `isServerUnreachable` is true while the browser is online, `ServerWakeupGate` polls `GET /health` (using `SERVER_ROOT_URL` with `_skipAuthRefresh: true`) every `3000ms` (up to `75000ms` before displaying a manual retry option).
* **E2EE Key & Backup Sync:** Publishes SPKI public keys (`PUT /users/me/keys`), fetches peer public keys (`GET /users/:id/public-key`), syncs passphrase-encrypted private key backups (`GET/PUT /users/me/key-backup`), and exchanges encrypted group room keys (`GET/PUT /groups/:groupId/keys`).
