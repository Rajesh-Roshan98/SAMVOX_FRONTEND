# SAMVOX — Frontend Architecture & System Design

> **SAMVOX** (*Samvaad* + *Vox*) — *Where Conversations Connect.*

This document describes the architecture of the **SAMVOX Frontend** web client (`SAMVOX_FRONTEND`). The application is a React 19 Single Page Application (SPA) built with Vite and structured around a **Feature-Driven Architecture (FDD)** with strict separation between server state and client UI state.

## Table of Contents

1. [Core Technology Stack](#1-core-technology-stack)
2. [Directory Structure Breakdown](#2-directory-structure-breakdown)
3. [Application Boot & Provider Hierarchy](#3-application-boot--provider-hierarchy)
4. [Routing, Layouts & Navigation Guards](#4-routing-layouts--navigation-guards)
5. [State Management Architecture](#5-state-management-architecture)
6. [Feature Modules (`src/features/`)](#6-feature-modules-srcfeatures)
7. [Theme System & Internationalization (i18n)](#7-theme-system--internationalization-i18n)
8. [Testing Architecture](#8-testing-architecture)

---

## 1. Core Technology Stack

* **UI Framework:** React `^19.2.6` and React DOM `^19.2.6`
* **Build & Dev Server:** Vite `^8.0.12` with `@vitejs/plugin-react` and `@/*` path alias (`jsconfig.json`, `vite.config.js`)
* **Routing:** React Router DOM `^7.18.4` (`createBrowserRouter`)
* **Server State:** TanStack React Query `^5.104.0`
* **Client State:** Zustand `^5.0.15`
* **HTTP & Real-Time:** Axios `^1.20.0` and Socket.IO Client `^4.8.4`
* **Styling & UI:** Tailwind CSS `^4.3.3`, `clsx`, `tailwind-merge`, `lucide-react`, `sonner`, `emoji-picker-react` `^5.3.0`
* **Internationalization:** `i18next` `^27.2.10` and `react-i18next` `^18.0.3`
* **Testing:** Vitest `^5.0.2`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`

---

## 2. Directory Structure Breakdown

| Directory | Responsibility |
| :--- | :--- |
| `src/app/layouts/` | Layout shells (`LandingLayout`, `AuthLayout`, `ChatLayout`, `MainLayout`) |
| `src/app/providers/` | Root React context providers (`QueryProvider`, `ThemeProvider`, `ToastProvider`, `SocketProvider`) |
| `src/app/router/` | Router configuration (`AppRouter.jsx`) and route guards (`ProtectedRoute.jsx`, `PublicRoute.jsx`) |
| `src/assets/` | Bundled SVG animations, WOFF2 fonts (`Inter`, `JetBrainsMono`), icons, images, and notification/call audio files |
| `src/components/` | Reusable UI primitives (`common/`), navigation bar (`navbar/`), and public storefront wrappers (`public/`) |
| `src/constants/` | Frozen endpoint paths (`apiConstants.js`), operational limits (`appConstants.js`), React Query keys (`queryKeys.js`), route paths (`routes.js`), and Socket.IO event names (`socketEvents.js`) |
| `src/data/` | Static content (`helpArticles.js`) |
| `src/features/` | Domain-isolated feature modules (`auth`, `chat`, `contact`, `group`, `landing`, `notification`, `profile`, `session`, `settings`, `user`), each encapsulating its own `api/`, `components/`, `hooks/`, `store/`, and `utils/` |
| `src/hooks/` | Shared cross-cutting hooks (`useDebounce`, `useInfiniteScroll`, `useOnlineStatus`, `useSocket`, `useTheme`, `useMediaQuery`, `usePageMeta`, etc.) |
| `src/i18n/` | `i18next` initialization and locale translation files (`en.json`, `hi.json`, `fr.json`, `de.json`) |
| `src/pages/` | Lazy-loaded page components mapped to routes |
| `src/services/` | Infrastructure adapters for HTTP (`api/`), WebSockets (`socket/`), Web Crypto E2EE (`crypto/`), and browser storage (`storage/`) |
| `src/styles/` | Tailwind entry stylesheet (`index.css`) and CSS custom property themes (`themes.css`) |
| `src/tests/` | Vitest global setup (`setup/setupTests.js`) and unit test suites (`unit/`) |
| `src/utils/` | Shared helpers (`cn.js`, `dateUtils.js`, `errorHandler.js`, `fileHelpers.js`, `logger.js`, `validators.js`, etc.) |

---

## 3. Application Boot & Provider Hierarchy

### Cold-Boot Sequence (`src/main.jsx`)
Before rendering the React tree, `bootstrap()` runs asynchronously:
1. **Configuration Sync:** Calls `GET /api/v1/config/client` (3-second timeout) to hydrate `appConstants.js` (`syncAppConstantsWithBackend`) and `socketEvents.js` (`syncSocketEventsWithBackend`). If unreachable or offline, local baseline defaults remain active and `authStore` records `isClientOffline` or `isServerUnreachable`.
2. **Session Hydration:** Attempts `authApi.refreshToken()` using the browser's HttpOnly refresh cookie. On success, stores the new `accessToken` in `authStore` and fetches the user profile via `GET /api/v1/profile/me`.
3. **Mount:** Marks `isInitializing = false` and mounts `<App />` inside `React.StrictMode`.

### Provider Tree (`src/App.jsx`)
```text
<QueryProvider>
  <ThemeProvider>
    <ToastProvider>
      <SocketProvider>
        <AmbientOfflineBanner />
        <ServerWakeupGate />
        <AppRouter />
      </SocketProvider>
    </ToastProvider>
  </ThemeProvider>
</QueryProvider>
```
`ServerWakeupGate` uses `useServerHealth` (`GET /health` polling) and `ServerWakeupScreen` when `isServerUnreachable` is true while online.

---

## 4. Routing, Layouts & Navigation Guards

All page components in `AppRouter.jsx` are lazy-loaded via `React.lazy()` and wrapped in `<Suspense fallback={<RouteLoadingFallback />}>` with a shared `RootErrorFallback` error boundary.

### Route Groups
* **Public Storefront (`LandingLayout`):** `/` (wrapped in `HomeGate` to redirect authenticated users to `/chat`), `/features`, `/security`, `/help`, `/help/:slug`, `/privacy`, `/terms`, `/contact`
* **Public Auth (`PublicRoute` + `AuthLayout`):** `/login`, `/register`, `/verify-email` (redirects authenticated users to `/chat` or their prior `location.state.from`)
* **Account Recovery (`AuthLayout`):** `/forgot-password` (`/reset-password` redirects to `/forgot-password`)
* **Protected Workspace (`ProtectedRoute`):**
  * `ChatLayout`: `/chat`, `/chat/:chatId`
  * `MainLayout`: `/profile`, `/settings`, `/settings/:tab`, `/change-password`, `/join/:inviteCode`
* **Fallback Routes:** `/unauthorized`, `/404`, `*`

### Guard Behavior
* `ProtectedRoute` waits while `isInitializing` is `true` to prevent premature redirects on page reload.
* If the client is offline (`isClientOffline`) or the backend is unreachable (`isServerUnreachable`) without an active session, `ProtectedRoute` renders a retryable `ErrorState` instead of redirecting to `/login`.

---

## 5. State Management Architecture

SAMVOX Frontend enforces a strict boundary between server state and client state:

* **Server State (TanStack React Query):** Configured in `QueryProvider.jsx` with `staleTime: 2 minutes`, `gcTime: 10 minutes`, `refetchOnWindowFocus: false`, `refetchOnReconnect: "always"`, and automatic retry suppression on `4xx` errors (up to 2 retries on `5xx`/network errors). All query keys are centralized in `src/constants/queryKeys.js`.
* **Auth State (`src/features/auth/store/authStore.js`):** Zustand store holding `user`, `accessToken`, `refreshToken`, `sessionId`, `isAuthenticated`, `isInitializing`, `isClientOffline`, and `isServerUnreachable` strictly in memory (never persisted to `localStorage`).
* **Chat UI State (`src/features/chat/store/chatStore.js`):** Zustand store holding ephemeral workspace UI state (`activeChatId`, `activeFilter`, `searchQuery`, `drafts`, `typingByChat`).

---

## 6. Feature Modules (`src/features/`)

| Feature | Key Capabilities |
| :--- | :--- |
| `auth` | Login, registration, email OTP verification, password reset, 2FA challenge/setup, Google & GitHub OAuth, step-up identity verification, account deletion |
| `chat` | Conversation list, direct chat creation, infinite-scroll messages, sending/editing/deleting, reactions, pinning, starring, typing indicators, seen status, E2EE text & media decryption hooks |
| `contact` | Public Contact Us inquiry API integration (`contactApi.js`) |
| `group` | Group creation, member management, admin promotion/demotion, ownership transfer, invite links, join requests, group settings |
| `landing` | Landing page capability pillars, device continuity, product preview, trust sections |
| `notification` | Notification inbox, unread badge counts, mark-as-read, batch deletion |
| `profile` | User profile card, profile editing, avatar/cover upload |
| `session` | Active hardware session list, device naming, trusted device toggling, remote revocation |
| `settings` | Account, chat, notification, privacy, security (2FA/sessions), and theme preferences; GDPR data export with step-up verification |
| `user` | User search, recent contacts, suggestions, profile drawer, blocked users modal, mute/report actions |

---

## 7. Theme System & Internationalization (i18n)

* **Theme System (`ThemeProvider.jsx`):** Supports `light`, `dark`, and `system` (via `window.matchMedia("(prefers-color-scheme: dark)")`). Synchronizes the `.dark` class, `data-theme` attribute, and `colorScheme` on `document.documentElement`, and listens for cross-tab `storage` events.
* **Internationalization (`src/i18n/index.js`):** Configures `i18next` with `en` (English), `hi` (Hindi), `fr` (French), and `de` (German) locales, persisting the selected language in `localStorage` and updating `document.documentElement.lang` and `dir`.

---

## 8. Testing Architecture

Unit tests are executed via **Vitest** (`npm test`) in a `jsdom` environment configured in `vite.config.js` and `src/tests/setup/setupTests.js`. The `src/tests/unit/` directory contains 9 test suites covering API contracts, stores, auth workflows, group invite UI, private user search, routing, and utility functions.

---

## 9. Client-Side E2EE Architecture (`src/services/crypto/`)

* **Web Crypto Engine (`e2eeService.js`):** Uses native `window.crypto.subtle` for ECDH P-256 identity keypairs, AES-GCM 256-bit authenticated encryption (12-byte random IVs), and PBKDF2 (SHA-256, 600,000 iterations) passphrase key-wrapping for encrypted backups.
* **Key Persistence (`cryptoKeyStore.js`):** Stores non-extractable private keys in browser IndexedDB.
* **Message & Group Helpers (`e2eeMessageHelper.js`, `e2eeGroupHelper.js`):** Handles per-conversation key derivation, group room key distribution, and encrypted media attachment workflows.
