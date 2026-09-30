# SAMVOX — Frontend Architecture Audit & Pre-Implementation Blueprint

> **SAMVOX** (*Samvaad* + *Vox*) — *Where Conversations Connect.*  
> **Document Type:** Production Architecture Audit & System Specification  
> **Target System:** SAMVOX Web Client (`SAMVOX_FRONTEND`)  
> **Source of Truth:** SAMVOX Production Backend (`SAMVOX_BACKEND`)  
> **Audit Status:** **REQUIRES RESTRUCTURING** (Before Feature Coding Commences)  

---

## 1. Executive Summary

An architectural audit of the `SAMVOX_FRONTEND` codebase was conducted against the completed, production-ready `SAMVOX_BACKEND` implementation. The frontend workspace currently reflects an early scaffolding blueprint initialized with Vite and React 19 (`19.2.6`), accompanied by 159 files and 65 directories. Of these, 150 files are 0-byte placeholder stubs, while the remaining non-empty files are stock Vite boilerplate (`App.jsx`, `App.css`, `main.jsx`, `index.css`, logos, and configuration files).

### Core Findings

1. **Architectural Split & Dual-Hierarchy Anti-Pattern:** The codebase exhibits a conflicting dual hierarchy. It defines domain components in `src/components/*` (e.g., `components/auth`, `components/chat`, `components/group`, `components/notifications`, `components/profile`, `components/settings`) alongside a parallel `src/features/*` tree (`features/auth`, `features/chat`, `features/group`, `features/notification`, `features/user`). Domain components are severed from their respective feature modules, violating modern Feature-Driven / Domain-Driven Architecture (FDD).
2. **Missing Architectural Domains:** The backend contains extensive, mature engines for **Multi-Device Session Management** (`/api/v1/sessions`), **Settings & Preferences** (`/api/v1/settings`), and **Profile Operations** (`/api/v1/profile`). These domains have no corresponding feature directories in `src/features/`.
3. **State Management & Server-State Conflict:** The blueprint establishes both TanStack React Query (`src/app/providers/QueryProvider.jsx`, `src/constants/queryKeys.js`) and Zustand stores (`chatStore.js`, `messageStore.js`, `authStore.js`, `rootStore.js`). In a production React application, chat lists, message timelines, notification inboxes, and user profiles are **Server State**. Attempting to maintain them simultaneously in Zustand and React Query creates severe cache duplication, race conditions, and synchronization hazards.
4. **Backend Contract Incompatibilities:**
   - **CSRF Protection:** The backend enforces HMAC-signed Double-Submit Cookie CSRF verification (`XSRF-TOKEN` cookie, `x-csrf-token` header, public bootstrap via `GET /api/v1/csrf-token`). The frontend blueprint lacks CSRF bootstrapping, token extraction, or request interceptor hooks.
   - **Device & Request Identity:** The backend requires hardware tracking headers (`x-device-id`, `x-device-name`, `x-request-id`) and enforces `deviceId` in login and refresh token DTOs. The frontend lacks any device UUID persistence or hardware metadata extraction.
   - **Message & Chat Routing:** The backend routes message history through `/api/v1/messages/target/:targetId?page=1&limit=50` (polymorphic for direct chat and group targets), direct chat creation through `POST /api/v1/chats/direct` (`{ targetUserId }`), and explicit action flags (`/pin`, `/unpin`, `/mute`, `/unmute`, `/archive`, `/unarchive`). The frontend blueprint presumes generic REST CRUD paths.
   - **Upload Multipart Field Contracts:** The backend Multer engine enforces strict field keys: `avatar`, `coverImage`, `media`, `voiceNote`, `groupIcon`, `document`, and `mediaFiles`. Generic keys like `file` will fail validation.
5. **Dependency & Scaffolding Deficits:** While config files exist for Tailwind CSS, PostCSS, Prettier, and JSConfig, the packages `tailwindcss`, `postcss`, `autoprefixer`, `axios`, `socket.io-client`, `zustand`, `@tanstack/react-query`, and `react-router-dom` are completely missing from `package.json`. Furthermore, React 19 is installed, requiring strict peer-dependency vetting before library installation.

**Audit Recommendation:** **REQUIRES RESTRUCTURING**. Restructure the folder boundaries into a unified Feature-Sliced architecture, reconcile server-state ownership, align network/socket adapters with backend contracts, and install required foundational dependencies before authoring UI components.

---

## 2. Project Context

The SAMVOX system is a real-time, multi-device communications platform. The backend is fully developed, tested, and documented.

### Backend Capabilities (Source of Truth)
- **Authentication & Security:** JWT Access Tokens (short-lived Bearer) + Refresh Tokens (family rotation, theft detection, hardware bound), Double-Submit HMAC CSRF protection with session binding, Redis rate limiting, account lockout protection, and soft-delete grace periods.
- **Multi-Device Sessions:** Up to 5 concurrent sessions per user with FIFO eviction, remote session revocation, session analytics, and device fingerprinting.
- **Real-Time Engine:** Modular Socket.IO implementation featuring strict handshake JWT authentication, distributed Redis presence, room authorization guards mitigating Broken Object Level Authorization (BOLA), sliding-window rate limiters, and a decoupled REST EventBus bridge.
- **Messaging & Chats:** 1-on-1 direct conversations, rich group chats with role-based member management (Admin, Member, Owner), invite links, join requests, message editing, soft-deletion, emoji reactions, pinned/starred flags, and typing/seen status indicators.
- **Media Engine:** Cloudinary integration with local fallback, handling avatars, cover banners, chat media, audio voice notes, and document attachments.
- **Preferences & System Controls:** Modular user settings (privacy, appearance, notifications, chat preferences) and a three-tier maintenance mode engine (`globalMaintenance`, `disabledModules`, `disabledEndpoints`).

### Frontend Current State
The frontend is in a pre-implementation blueprint state. A default Vite 8 + React 19 application was generated, and directory trees with empty stub files were created to outline hypothetical components and services. No production features have been developed.

---

## 3. Current Frontend Architecture

The current frontend blueprint attempts to implement a hybrid architecture:

```
src/
├── app/          # Core application configuration, layouts, router, root providers
├── assets/       # Static assets, fonts, icons, media files
├── components/   # UI components categorized by domain
├── constants/    # Global configuration constants, routes, socket events
├── features/     # Feature-oriented slices (api, hooks, store, utils)
├── hooks/        # Shared application-level React hooks
├── pages/        # Route page views
├── services/     # Global infrastructure services (API, Socket, Storage)
├── styles/       # CSS stylesheets and themes
├── tests/        # Centralized test directory
└── utils/        # Generic helper functions
```

### Architectural Friction Points
1. **Domain Component Dislocation:** Domain components (e.g., `components/chat/MessageBubble.jsx`) are separated from feature logic (`features/chat/`). Developers must navigate between two distinct trees for a single capability.
2. **Redundant Service and Constant Layers:** Event dictionaries, API clients, and storage utilities are defined in two or three separate locations (e.g., `src/constants/socketEvents.js` vs `src/services/socket/socketEvents.js`).
3. **Premature Scaffolding:** Empty utility and test folders create maintenance noise without providing architectural value.

---

## 4. Current Folder Structure

Below is the complete directory tree of `SAMVOX_FRONTEND` (excluding `node_modules` and `.git`):

```
SAMVOX_FRONTEND/
├── .vscode/
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   ├── providers/
│   │   ├── router/
│   │   └── store/
│   ├── assets/
│   │   ├── animations/
│   │   ├── fonts/
│   │   ├── icons/
│   │   ├── images/
│   │   └── sounds/
│   ├── components/
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── common/
│   │   ├── group/
│   │   ├── navbar/
│   │   ├── notifications/
│   │   ├── profile/
│   │   └── settings/
│   ├── constants/
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── chat/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── group/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── notification/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   └── user/
│   │       ├── api/
│   │       ├── hooks/
│   │       ├── store/
│   │       └── utils/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   │   ├── api/
│   │   ├── socket/
│   │   └── storage/
│   ├── styles/
│   ├── tests/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── setup/
│   │   ├── stores/
│   │   └── utils/
│   └── utils/
```

---

## 5. Folder-by-Folder Analysis

Each of the 65 directories in `SAMVOX_FRONTEND` is analyzed below:

| # | Directory Path | Purpose | Responsibility | Backend Relationship | Current State | Recommendation | Reasoning |
|---|---|---|---|---|---|---|---|
| 1 | `.vscode` | IDE configuration | Editor format-on-save and file exclusions | None | Contains `settings.json` | **KEEP** | Standard developer workspace consistency. |
| 2 | `public` | Static web root | Unprocessed static assets served directly | None | Contains icons, manifests, favicons | **KEEP** | Standard Vite public directory. |
| 3 | `public/images` | Public image root | Publicly accessible logos or banners | None | Empty directory | **KEEP** | Useful for static brand images. |
| 4 | `src` | Application source root | Houses all application code | Entire backend interface | Contains entry files and subdirectories | **KEEP** | Core source root. |
| 5 | `src/app` | Application bootstrap | Shell orchestration, root providers, routes | Connects app shell to backend APIs | Subdirectories for layouts, providers, router, store | **KEEP** | Standard architectural root for application setup. |
| 6 | `src/app/layouts` | Page layout wrappers | Defines persistent UI layouts (Auth, Chat, Main) | Maps to authenticated vs unauthenticated route views | Contains 3 empty layout files | **KEEP** | Crucial for route structure and UI shell encapsulation. |
| 7 | `src/app/providers` | Context providers | Composes React context providers (Query, Socket, Theme, Toast) | Connects client runtime to backend Socket/API | Contains 4 empty provider files | **KEEP** | Necessary for injecting global runtime contexts. |
| 8 | `src/app/router` | Route definitions | Client-side routing, protected/public route guards | Enforces authentication barrier matching backend | Contains 3 empty router files | **KEEP** | Essential for navigation and authorization boundaries. |
| 9 | `src/app/store` | Global client store | Root store container | None directly | Contains `rootStore.js` | **REMOVE** | Zustand does not require a monolithic root store. State should be scoped. |
| 10 | `src/assets` | Bundled asset root | Static media bundled by Vite | Relates to fallback avatars, illustrations | Contains Vite assets and subdirectories | **KEEP** | Standard location for bundled assets. |
| 11 | `src/assets/animations` | Animation assets | Lottie JSON or CSS animation data | None | Empty directory | **CREATE LATER** | Unnecessary until animated interactions are implemented. |
| 12 | `src/assets/fonts` | Local web fonts | Self-hosted typography files | None | Empty directory | **CREATE LATER** | Google Fonts or CDN fonts can be linked via `index.html`. |
| 13 | `src/assets/icons` | Custom SVG icons | Icon vector graphics | None | Empty directory | **CREATE LATER** | Icon libraries like `lucide-react` reduce need for local SVGs. |
| 14 | `src/assets/images` | Static illustrations | Application empty-state graphics and banners | Static fallback for Cloudinary images | Empty directory | **KEEP** | Needed for empty state and error illustrations. |
| 15 | `src/assets/sounds` | Audio alert files | Notification and message chime audio files | Plays on `message:received` socket events | Empty directory | **CREATE LATER** | Audio chimes will be added during notification phase. |
| 16 | `src/components` | Shared UI components | Presentation layer | None directly | Contains domain folders and common folder | **MERGE** | Domain folders should merge into `features/*`. Only `common` stays here. |
| 17 | `src/components/auth` | Auth form UI | Presentation for login, register, OTP, passwords | Corresponds to `/api/v1/auth` endpoints | Contains 6 form files | **MERGE** | Move to `features/auth/components`. |
| 18 | `src/components/chat` | Chat window UI | Presentation for conversation bubbles, inputs, lists | Corresponds to `/api/v1/chats` and `/api/v1/messages` | Contains 20 chat component files | **MERGE** | Move to `features/chat/components`. |
| 19 | `src/components/common` | Design system UI | Reusable primitives (Button, Modal, Input, Spinner) | Independent of backend | Contains 15 UI primitive files | **KEEP** | Core reusable design kit. |
| 20 | `src/components/group` | Group management UI | Presentation for group creation, members, settings | Corresponds to `/api/v1/groups` | Contains 5 group component files | **MERGE** | Move to `features/group/components`. |
| 21 | `src/components/navbar` | Navigation bar UI | Header navigation and user profile drawer | Reflects user session and unread counts | Contains 3 navigation files | **KEEP** | Shell navigation belongs in shared layout components. |
| 22 | `src/components/notifications` | Notification tray UI | Presentation for notification bell, items, badges | Corresponds to `/api/v1/notifications` | Contains 3 notification files | **MERGE** | Move to `features/notification/components`. |
| 23 | `src/components/profile` | Profile display UI | Presentation for avatar upload, profile card | Corresponds to `/api/v1/profile` | Contains 4 profile files | **MERGE** | Create `features/profile/components` and move files there. |
| 24 | `src/components/settings` | Settings view UI | Presentation for user preferences tabs | Corresponds to `/api/v1/settings` | Contains 4 settings files | **MERGE** | Create `features/settings/components` and move files there. |
| 25 | `src/constants` | Global constants | Immutable configurations, route URLs, keys | Matches backend routes, error codes, and events | Contains 5 constant files | **KEEP** | Vital single source of truth for constants. |
| 26 | `src/features` | Feature module root | Domain-driven feature slicing | Bridges backend domains to frontend slices | Contains 5 feature folders | **KEEP** | Foundation of modern feature architecture. |
| 27 | `src/features/auth` | Auth feature slice | State, API, and hooks for authentication | Corresponds to `/api/v1/auth` | Contains api, hooks, store, utils | **KEEP** | Fundamental domain module. |
| 28 | `src/features/auth/api` | Auth API endpoints | Axios calls for registration, login, refresh, OTP | Maps to `authRoutes.js` | Contains `authApi.js` | **KEEP** | Clear API abstraction. |
| 29 | `src/features/auth/hooks` | Auth React hooks | React Query mutations for login/logout/session | Encapsulates auth lifecycle | Contains 5 hook files | **KEEP** | Essential for consuming auth operations. |
| 30 | `src/features/auth/store` | Auth client state | Stores active session token and user profile | Holds JWT and session context | Contains `authStore.js` | **KEEP** | Necessary for client-side auth state. |
| 31 | `src/features/auth/utils` | Auth helpers | Token parsers and validation helpers | Mirrors backend token rules | Contains `authHelpers.js` | **KEEP** | Scoped utility functions. |
| 32 | `src/features/chat` | Chat feature slice | State, API, and logic for conversations | Corresponds to `/api/v1/chats` and `/messages` | Contains api, hooks, store, utils | **KEEP** | Core domain feature. |
| 33 | `src/features/chat/api` | Chat & Message API | Network queries for chats, message history | Maps to `chatRoutes.js`, `messageRoutes.js` | Contains `chatApi.js`, `messageApi.js` | **KEEP** | Clean separation of network contracts. |
| 34 | `src/features/chat/hooks` | Chat React hooks | Queries for active chats, messages, infinite scroll | Interfaces with backend pagination | Contains 6 hook files | **KEEP** | Core data fetching and mutations. |
| 35 | `src/features/chat/store` | Chat UI state | Tracks active chat ID, drafting text, local flags | Mirrors active socket room | Contains `chatStore.js`, `messageStore.js` | **MERGE** | Merge `messageStore.js` into React Query cache and `chatStore.js`. |
| 36 | `src/features/chat/utils` | Chat helpers | Date formatters, bubble clustering logic | Prepares payloads for backend | Contains `messageHelpers.js` | **KEEP** | Domain-specific helpers. |
| 37 | `src/features/group` | Group feature slice | State, API, logic for group management | Corresponds to `/api/v1/groups` | Empty subdirectories | **KEEP** | Core domain module; populate with components and API. |
| 38 | `src/features/group/api` | Group API | Network calls for group CRUD, members, invites | Maps to `groupRoutes.js` | Empty directory | **KEEP** | Needed for group network operations. |
| 39 | `src/features/group/hooks` | Group hooks | Hooks for group details, membership changes | Wraps group mutations | Empty directory | **KEEP** | Needed for group React Query hooks. |
| 40 | `src/features/group/store` | Group client state | Active group drawer state, selected members | None | Empty directory | **REMOVE** | Group data belongs in React Query cache. Store is premature. |
| 41 | `src/features/group/utils` | Group helpers | Member permission checks, role helpers | Matches backend permissions | Empty directory | **CREATE LATER** | Create when group logic is implemented. |
| 42 | `src/features/notification` | Notification feature | State, API, logic for user notifications | Corresponds to `/api/v1/notifications` | Empty subdirectories | **KEEP** | Core domain module. |
| 43 | `src/features/notification/api` | Notification API | Network calls for fetching and marking notifications | Maps to `notificationRoutes.js` | Empty directory | **KEEP** | Needed for notification HTTP endpoints. |
| 44 | `src/features/notification/hooks` | Notification hooks | Hooks for unread count, mark-read, delete | Syncs with socket count updates | Empty directory | **KEEP** | Needed for consuming notifications. |
| 45 | `src/features/notification/store` | Notification client state | Notification drawer open/closed state | None | Empty directory | **REMOVE** | Notifications are server state. Client state fits in UI store. |
| 46 | `src/features/notification/utils` | Notification helpers | Categorization and grouping helpers | Matches backend notification types | Empty directory | **CREATE LATER** | Create when notification formatting is implemented. |
| 47 | `src/features/user` | User feature slice | User discovery, search, relations (block/mute) | Corresponds to `/api/v1/users` | Empty subdirectories | **KEEP** | Core domain module. |
| 48 | `src/features/user/api` | User API | Network calls for user search, contacts, relations | Maps to `userRoutes.js` | Empty directory | **KEEP** | Needed for user queries. |
| 49 | `src/features/user/hooks` | User hooks | Hooks for search query, blocking, muting | Wraps user operations | Empty directory | **KEEP** | Needed for user mutations. |
| 50 | `src/features/user/store` | User client state | Temporary search state or contact drawer | None | Empty directory | **REMOVE** | User data is server state handled by React Query. |
| 51 | `src/features/user/utils` | User helpers | Display name and online badge formatters | Mirrors backend user DTO | Empty directory | **CREATE LATER** | Create when user formatting logic is needed. |
| 52 | `src/hooks` | Global shared hooks | Cross-feature utilities (debounce, media query, etc.) | Independent of backend | Contains 8 shared hook files | **KEEP** | Standard location for reusable React hooks. |
| 53 | `src/pages` | Route page views | Top-level routed views | Maps to application route map | Contains 9 page files | **KEEP** | Standard for page-level components. |
| 54 | `src/services` | Infrastructure adapters | External systems (HTTP, WebSocket, Storage) | Directly connects to backend | Contains api, socket, storage | **KEEP** | Clean infrastructure boundary. |
| 55 | `src/services/api` | HTTP client adapter | Axios client, interceptors, token refresh | Interfaces with Express `/api/v1` routes | Contains 3 API client files | **KEEP** | Crucial for centralized HTTP transport. |
| 56 | `src/services/socket` | WebSocket adapter | Socket.io connection, reconnects, event mapping | Interfaces with backend Socket.io server | Contains 4 socket files | **KEEP** | Crucial for real-time WebSocket transport. |
| 57 | `src/services/storage` | Browser storage adapter | LocalStorage and SessionStorage abstractions | Stores deviceId, theme preferences | Contains 2 storage files | **KEEP** | Encapsulates browser persistence. |
| 58 | `src/styles` | Global stylesheets | CSS variables, Tailwind directives, theme rules | Matches backend theme configurations | Contains 3 CSS files | **KEEP** | Global design system styles. |
| 59 | `src/tests` | Automated tests root | Test suites for components, hooks, stores, utils | Validates frontend contracts | Contains 5 test subdirectories | **MERGE** | Colocating tests with features is preferable; keep root for setup/integration. |
| 60 | `src/tests/components` | Component tests | Unit and integration tests for UI components | None | Empty directory | **MERGE** | Colocate tests within `components/common` or `features/*/components`. |
| 61 | `src/tests/hooks` | Hook tests | Tests for custom React hooks | None | Empty directory | **MERGE** | Colocate tests next to hooks. |
| 62 | `src/tests/setup` | Test harness setup | Vitest setup, Mock Service Worker (MSW) mocks | Mocks backend API and Socket | Empty directory | **KEEP** | Needed for global test configuration. |
| 63 | `src/tests/stores` | Store tests | Tests for Zustand state machines | None | Empty directory | **MERGE** | Colocate tests next to stores. |
| 64 | `src/tests/utils` | Utility tests | Unit tests for pure helper functions | None | Empty directory | **MERGE** | Colocate tests next to utils. |
| 65 | `src/utils` | Shared utility library | Formatting, logging, validation, error handling | Matches backend formats | Contains 9 utility files | **KEEP** | Standard library for cross-cutting helpers. |

---

## 6. File-by-File Analysis

Every file across the `SAMVOX_FRONTEND` project is classified using exactly one of the five required statuses: **KEEP**, **REMOVE**, **MERGE**, **CREATE LATER**, or **REVIEW FURTHER**.

### 6.1 Project Configuration & Root Files

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `.env` | Environment secrets; empty | Necessary | Root | Overlaps `.env.example` | **KEEP** | Required for local Vite env variables (`VITE_API_URL`, `VITE_SOCKET_URL`). |
| `.env.example` | Template for environment vars; empty | Necessary | Root | Template for `.env` | **KEEP** | Essential documentation for developer onboarding. |
| `.gitignore` | Git exclusions; standard Vite config | Necessary | Root | None | **KEEP** | Excludes `node_modules`, `dist`, `.env`. |
| `eslint.config.js` | Flat ESLint config; configured | Necessary | Root | None | **KEEP** | Enforces code quality and React hook rules. |
| `index.html` | HTML entry point; configured | Necessary | Root | None | **KEEP** | Application mount point. Title should be updated to "SAMVOX". |
| `jsconfig.json` | Path alias mapping; empty | Necessary | Root | None | **KEEP** | Required to configure `@/*` alias for Vite imports. |
| `package.json` | Project manifest; Vite default | Necessary | Root | None | **KEEP** | Core dependency manifest; requires dependencies to be added. |
| `package-lock.json` | Lockfile; generated | Necessary | Root | None | **KEEP** | Ensures deterministic installs. |
| `postcss.config.js` | PostCSS pipeline; empty | Necessary | Root | None | **KEEP** | Required for Tailwind CSS processing. |
| `prettier.config.js` | Prettier code formatter; empty | Necessary | Root | None | **KEEP** | Ensures consistent formatting across teams. |
| `README.md` | Documentation; default Vite text | Necessary | Root | None | **KEEP** | Project documentation; replace Vite text with SAMVOX frontend architecture guide. |
| `tailwind.config.js` | Tailwind CSS configuration; empty | Necessary | Root | None | **KEEP** | Needed for design tokens, typography, and dark mode classes. |
| `vite.config.js` | Vite build config; minimal | Necessary | Root | None | **KEEP** | Core bundler config; requires `@` alias resolution to be configured. |
| `.vscode/settings.json` | Workspace settings; format on save | Recommended | Root | None | **KEEP** | Preserves team formatting standards. |

### 6.2 Public Directory Files

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `public/favicon.ico` | Browser tab icon; empty | Necessary | `public/` | `favicon.svg` | **KEEP** | Standard legacy browser fallback icon. |
| `public/favicon.svg` | Modern vector tab icon; non-empty | Necessary | `public/` | None | **KEEP** | Modern scalable vector favicon. |
| `public/icons.svg` | SVG icon sprite; non-empty | Optional | `public/` | `src/assets/icons` | **REVIEW FURTHER** | If an icon package like `lucide-react` is adopted, this static sprite is redundant. If used for static branding, keep. |
| `public/manifest.json` | PWA manifest; empty | Optional | `public/` | None | **CREATE LATER** | PWA manifest should be configured during the progressive web app hardening phase. |
| `public/robots.txt` | Crawler directives; empty | Optional | `public/` | None | **CREATE LATER** | Relevant for public deployment; not needed for initial chat development. |

### 6.3 Source Root Files

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `src/App.css` | Stock Vite styles; non-empty | Unnecessary | `src/` | Conflicts with `index.css` | **REMOVE** | Vite starter styling containing demo counters and spinning logos. |
| `src/App.jsx` | Stock Vite demo page; non-empty | Temporary | `src/` | Conflicts with router | **KEEP** | Keep temporarily until `AppRouter.jsx` mounts the real layouts. |
| `src/index.css` | Global CSS; non-empty | Necessary | `src/` | Duplicates `styles/index.css` | **MERGE** | Merge with `src/styles/index.css`. Keep a single canonical entry at `src/styles/index.css`. |
| `src/main.jsx` | React root mount; non-empty | Necessary | `src/` | None | **KEEP** | Standard React 19 entry point (`createRoot`). |
| `src/vite-env.d.ts` | TypeScript declarations; empty | Optional | `src/` | None | **REMOVE** | Project uses JavaScript (`.jsx`/`.js`). TypeScript declarations are unused. |

### 6.4 App Infrastructure Files (`src/app/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `src/app/layouts/AuthLayout.jsx` | Split-screen auth layout wrapper; empty | Necessary | `src/app/layouts/` | None | **KEEP** | Provides branding banner and centered form container for auth views. |
| `src/app/layouts/ChatLayout.jsx` | Desktop 3-pane / mobile 1-pane chat shell; empty | Necessary | `src/app/layouts/` | Overlaps `MainLayout.jsx` | **KEEP** | Specialized layout for sidebar, chat window, and info drawer. |
| `src/app/layouts/MainLayout.jsx` | Generic application layout with navbar; empty | Optional | `src/app/layouts/` | Overlaps `ChatLayout.jsx` | **MERGE** | Merge with `ChatLayout.jsx` or reserve strictly for Settings/Profile pages. |
| `src/app/providers/QueryProvider.jsx` | TanStack QueryClient provider; empty | Necessary | `src/app/providers/` | None | **KEEP** | Manages server cache, garbage collection, and retry policies. |
| `src/app/providers/SocketProvider.jsx` | WebSocket lifecycle context; empty | Necessary | `src/app/providers/` | `hooks/useSocket.js` | **KEEP** | Mounts socket instance and handles token authentication and room joins. |
| `src/app/providers/ThemeProvider.jsx` | Dark/light theme context; empty | Necessary | `src/app/providers/` | None | **KEEP** | Syncs theme with `settings:updated` socket event and local storage. |
| `src/app/providers/ToastProvider.jsx` | Notification toast host; empty | Necessary | `src/app/providers/` | None | **KEEP** | Displays network errors, rate limit warnings, and system alerts. |
| `src/app/router/AppRouter.jsx` | React Router route table; empty | Necessary | `src/app/router/` | None | **KEEP** | Top-level declarative router (`createBrowserRouter`). |
| `src/app/router/ProtectedRoute.jsx` | Route guard checking authenticated user; empty | Necessary | `src/app/router/` | None | **KEEP** | Prevents unauthenticated access to chat, profile, and settings. |
| `src/app/router/PublicRoute.jsx` | Route guard redirecting logged-in users; empty | Necessary | `src/app/router/` | None | **KEEP** | Prevents logged-in users from seeing login or registration screens. |
| `src/app/store/rootStore.js` | Monolithic store aggregation; empty | Unnecessary | `src/app/store/` | Conflicts with Zustand philosophy | **REMOVE** | Zustand relies on decoupled slice stores. A monolithic root store is an anti-pattern. |

### 6.5 Asset Files (`src/assets/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `src/assets/hero.png` | Stock Vite image; non-empty | Unnecessary | `src/assets/` | None | **REMOVE** | Vite starter template image. |
| `src/assets/react.svg` | Stock React logo; non-empty | Unnecessary | `src/assets/` | None | **REMOVE** | Vite starter template vector. |
| `src/assets/vite.svg` | Stock Vite logo; non-empty | Unnecessary | `src/assets/` | None | **REMOVE** | Vite starter template vector. |

### 6.6 Component Files (`src/components/`)

#### Auth Components (`src/components/auth/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `AuthBanner.jsx` | Visual brand illustration panel; empty | Necessary | `components/auth/` | Belongs in feature | **MERGE** | Move to `src/features/auth/components/AuthBanner.jsx`. |
| `ForgotPasswordForm.jsx` | Form requesting password reset OTP; empty | Necessary | `components/auth/` | Belongs in feature | **MERGE** | Move to `src/features/auth/components/ForgotPasswordForm.jsx`. |
| `LoginForm.jsx` | User login form (email/user + pass); empty | Necessary | `components/auth/` | Belongs in feature | **MERGE** | Move to `src/features/auth/components/LoginForm.jsx`. |
| `PasswordInput.jsx` | Password input with toggle visibility; empty | Necessary | `components/auth/` | `components/common/Input.jsx` | **MERGE** | Move to `src/components/common/PasswordInput.jsx` as a reusable UI primitive. |
| `RegisterForm.jsx` | Account registration form; empty | Necessary | `components/auth/` | Belongs in feature | **MERGE** | Move to `src/features/auth/components/RegisterForm.jsx`. |
| `ResetPasswordForm.jsx` | Form submitting new password + OTP; empty | Necessary | `components/auth/` | Belongs in feature | **MERGE** | Move to `src/features/auth/components/ResetPasswordForm.jsx`. |

#### Chat Components (`src/components/chat/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `ChatHeader.jsx` | Active conversation header with actions; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatHeader.jsx`. |
| `ChatItem.jsx` | Sidebar conversation summary row; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatItem.jsx`. |
| `ChatList.jsx` | Virtualized sidebar list of conversations; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatList.jsx`. |
| `ChatSearch.jsx` | In-chat message and contact search bar; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatSearch.jsx`. |
| `ChatSidebar.jsx` | Sidebar container with tabs, list, controls; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatSidebar.jsx`. |
| `ChatSkeleton.jsx` | Loading skeleton for conversation list; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatSkeleton.jsx`. |
| `ChatWindow.jsx` | Main conversation viewport container; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/ChatWindow.jsx`. |
| `EmojiPicker.jsx` | Emoji selector popup; empty | Necessary | `components/chat/` | Reusable primitive | **MERGE** | Move to `src/components/common/EmojiPicker.jsx` or feature components. |
| `FilePreview.jsx` | Upload attachment preview before send; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/FilePreview.jsx`. |
| `FileUpload.jsx` | Drag-and-drop file upload target; empty | Necessary | `components/chat/` | Reusable primitive | **MERGE** | Move to `src/components/common/FileUpload.jsx`. |
| `MediaViewer.jsx` | Fullscreen modal for viewing images/videos; empty | Necessary | `components/chat/` | Reusable primitive | **MERGE** | Move to `src/components/common/MediaViewer.jsx`. |
| `MessageActions.jsx` | Context menu (edit, delete, star, react); empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/MessageActions.jsx`. |
| `MessageBubble.jsx` | Individual chat message bubble; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/MessageBubble.jsx`. |
| `MessageInput.jsx` | Rich text/message input with send button; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/MessageInput.jsx`. |
| `MessageList.jsx` | Virtualized infinite scroll message timeline; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/MessageList.jsx`. |
| `MessageSkeleton.jsx` | Skeleton loader for message history; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/MessageSkeleton.jsx`. |
| `OnlineStatus.jsx` | Green/gray online indicator dot; empty | Necessary | `components/chat/` | Reusable primitive | **MERGE** | Move to `src/components/common/OnlineStatus.jsx`. |
| `SeenStatus.jsx` | Read receipt icon (single/double blue ticks); empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/SeenStatus.jsx`. |
| `TypingIndicator.jsx` | Animated 3-dot typing bubble; empty | Necessary | `components/chat/` | Belongs in feature | **MERGE** | Move to `src/features/chat/components/TypingIndicator.jsx`. |
| `UnreadBadge.jsx` | Badge displaying numeric unread count; empty | Necessary | `components/chat/` | Reusable primitive | **MERGE** | Move to `src/components/common/UnreadBadge.jsx`. |

#### Common UI Components (`src/components/common/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `Avatar.jsx` | User/Group circular avatar with fallback; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `Button.jsx` | Standardized button with variants and loading state; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `ConfirmDialog.jsx` | Modal dialog for destructive actions; empty | Necessary | `components/common/` | `Modal.jsx` | **KEEP** | Specialized confirmation modal. |
| `Dropdown.jsx` | Accessible popover dropdown menu; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `EmptyState.jsx` | Placeholder view for empty lists/conversations; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `ErrorState.jsx` | Error boundary presentation card; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `InfiniteScrollLoader.jsx` | IntersectionObserver trigger for pagination; empty | Necessary | `components/common/` | `hooks/useInfiniteScroll.js` | **KEEP** | Declarative sentinel component for infinite queries. |
| `Input.jsx` | Styled text input with error message; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `Loader.jsx` | Full-screen or container loading state; empty | Necessary | `components/common/` | `Spinner.jsx` | **MERGE** | Merge with `Spinner.jsx` or differentiate as full-page overlay. |
| `Modal.jsx` | Accessible dialog dialog container; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `SearchInput.jsx` | Input with search icon and clear button; empty | Necessary | `components/common/` | `Input.jsx` | **KEEP** | Reusable search component. |
| `Skeleton.jsx` | Animated pulsing placeholder bar; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive for loading states. |
| `Spinner.jsx` | SVG loading spinner; empty | Necessary | `components/common/` | `Loader.jsx` | **KEEP** | Basic vector animation primitive. |
| `TextArea.jsx` | Auto-expanding textarea component; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |
| `Tooltip.jsx` | Hover tooltip popover; empty | Necessary | `components/common/` | None | **KEEP** | Core reusable primitive. |

#### Group Components (`src/components/group/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `AddMembersModal.jsx` | Modal to search and add group members; empty | Necessary | `components/group/` | Belongs in feature | **MERGE** | Move to `src/features/group/components/AddMembersModal.jsx`. |
| `CreateGroupModal.jsx` | Modal to create group with avatar and name; empty | Necessary | `components/group/` | Belongs in feature | **MERGE** | Move to `src/features/group/components/CreateGroupModal.jsx`. |
| `GroupInfoModal.jsx` | Group detail view (members, media, links); empty | Necessary | `components/group/` | Belongs in feature | **MERGE** | Move to `src/features/group/components/GroupInfoModal.jsx`. |
| `GroupMembers.jsx` | Member list with role badges and kick/promote actions; empty | Necessary | `components/group/` | Belongs in feature | **MERGE** | Move to `src/features/group/components/GroupMembers.jsx`. |
| `GroupSettings.jsx` | Admin controls (only admins can edit/send); empty | Necessary | `components/group/` | Belongs in feature | **MERGE** | Move to `src/features/group/components/GroupSettings.jsx`. |

#### Navbar Components (`src/components/navbar/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `MobileNavbar.jsx` | Bottom navigation bar for mobile screens; empty | Necessary | `components/navbar/` | None | **KEEP** | Crucial for responsive mobile layout. |
| `Navbar.jsx` | Top/sidebar navigation bar for desktop; empty | Necessary | `components/navbar/` | None | **KEEP** | Main desktop navigation container. |
| `UserMenu.jsx` | User avatar popover menu (Profile, Settings, Logout); empty | Necessary | `components/navbar/` | None | **KEEP** | Quick action menu for user session. |

#### Notification Components (`src/components/notifications/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `NotificationBadge.jsx` | Unread notification count badge; empty | Necessary | `components/notifications/` | `UnreadBadge.jsx` | **MERGE** | Move to `src/features/notification/components/NotificationBadge.jsx`. |
| `NotificationDropdown.jsx` | Dropdown tray listing recent notifications; empty | Necessary | `components/notifications/` | Belongs in feature | **MERGE** | Move to `src/features/notification/components/NotificationDropdown.jsx`. |
| `NotificationItem.jsx` | Individual notification row with action buttons; empty | Necessary | `components/notifications/` | Belongs in feature | **MERGE** | Move to `src/features/notification/components/NotificationItem.jsx`. |

#### Profile Components (`src/components/profile/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `EditProfileForm.jsx` | Form to edit name, bio, and status; empty | Necessary | `components/profile/` | Belongs in feature | **MERGE** | Move to `src/features/profile/components/EditProfileForm.jsx`. |
| `ProfileCard.jsx` | User profile overview card; empty | Necessary | `components/profile/` | Belongs in feature | **MERGE** | Move to `src/features/profile/components/ProfileCard.jsx`. |
| `UserAvatarUpload.jsx` | Avatar image cropper and uploader; empty | Necessary | `components/profile/` | Belongs in feature | **MERGE** | Move to `src/features/profile/components/UserAvatarUpload.jsx`. |
| `UserInfo.jsx` | Profile details display (email, joined date, stats); empty | Necessary | `components/profile/` | Belongs in feature | **MERGE** | Move to `src/features/profile/components/UserInfo.jsx`. |

#### Settings Components (`src/components/settings/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `AccountSettings.jsx` | Password change and account deletion panel; empty | Necessary | `components/settings/` | Belongs in feature | **MERGE** | Move to `src/features/settings/components/AccountSettings.jsx`. |
| `NotificationSettings.jsx` | Push notification preference toggles; empty | Necessary | `components/settings/` | Belongs in feature | **MERGE** | Move to `src/features/settings/components/NotificationSettings.jsx`. |
| `PrivacySettings.jsx` | Online status and read receipt privacy toggles; empty | Necessary | `components/settings/` | Belongs in feature | **MERGE** | Move to `src/features/settings/components/PrivacySettings.jsx`. |
| `ThemeSettings.jsx` | Dark/light mode and chat appearance settings; empty | Necessary | `components/settings/` | Belongs in feature | **MERGE** | Move to `src/features/settings/components/ThemeSettings.jsx`. |

### 6.7 Constants Files (`src/constants/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `apiConstants.js` | API endpoints and HTTP error codes; empty | Necessary | `src/constants/` | Overlaps `routes.js` | **KEEP** | Single source of truth for backend endpoints and timeout configs. |
| `appConstants.js` | App-wide limits (upload limits, pagination); empty | Necessary | `src/constants/` | None | **KEEP** | Mirrors backend `APP_CONSTANTS` (limits, page size, session caps). |
| `queryKeys.js` | React Query cache key definitions; empty | Necessary | `src/constants/` | None | **KEEP** | Critical for consistent cache invalidation across features. |
| `routes.js` | Client-side frontend route paths; empty | Necessary | `src/constants/` | None | **KEEP** | Single source of truth for frontend navigation routes. |
| `socketEvents.js` | Socket event name definitions; empty | Necessary | `src/constants/` | Duplicates `services/socket/socketEvents.js` | **MERGE** | Keep this file as canonical; remove `services/socket/socketEvents.js`. |

### 6.8 Feature Files (`src/features/`)

#### Feature: Auth (`src/features/auth/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `api/authApi.js` | Axios calls for auth endpoints; empty | Necessary | `features/auth/api/` | None | **KEEP** | Maps directly to backend `authRoutes.js`. |
| `hooks/useAuth.js` | Facade hook exposing auth state and actions; empty | Necessary | `features/auth/hooks/` | Overlaps sub-hooks | **KEEP** | Primary auth consumer interface. |
| `hooks/useLogin.js` | React Query mutation for login; empty | Optional | `features/auth/hooks/` | Overlaps `useAuth.js` | **MERGE** | Consolidate inside `useAuth.js` or keep as discrete mutation hook. |
| `hooks/useLogout.js` | Mutation for single/all device logout; empty | Optional | `features/auth/hooks/` | Overlaps `useAuth.js` | **MERGE** | Consolidate inside `useAuth.js`. |
| `hooks/useRefreshToken.js` | Token refresh handler; empty | Redundant | `features/auth/hooks/` | Duplicates `services/api/refreshToken.js` | **MERGE** | Token refresh belongs in the Axios response interceptor, not a React hook. |
| `hooks/useRegister.js` | Mutation for user registration; empty | Optional | `features/auth/hooks/` | Overlaps `useAuth.js` | **MERGE** | Consolidate inside `useAuth.js`. |
| `store/authStore.js` | Zustand store for user token, deviceId, user profile; empty | Necessary | `features/auth/store/` | None | **KEEP** | Core client-side authentication state store. |
| `utils/authHelpers.js` | Helper to decode JWT and check expiration; empty | Necessary | `features/auth/utils/` | None | **KEEP** | Scoped auth utility functions. |

#### Feature: Chat (`src/features/chat/`)
| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `api/chatApi.js` | API calls for conversations (`/api/v1/chats`); empty | Necessary | `features/chat/api/` | None | **KEEP** | Maps to backend `chatRoutes.js`. |
| `api/messageApi.js` | API calls for messages (`/api/v1/messages`); empty | Necessary | `features/chat/api/` | None | **KEEP** | Maps to backend `messageRoutes.js`. |
| `hooks/useChats.js` | React Query hook for conversation list; empty | Necessary | `features/chat/hooks/` | None | **KEEP** | Fetches and caches sidebar conversation list. |
| `hooks/useInfiniteMessages.js`| Infinite query for message history; empty | Necessary | `features/chat/hooks/` | Overlaps `useMessages.js` | **MERGE** | Merge with `useMessages.js`. Infinite scroll is the standard message query. |
| `hooks/useMessages.js` | Query for message history; empty | Necessary | `features/chat/hooks/` | Overlaps `useInfiniteMessages.js` | **KEEP** | Keep as the unified messages hook using `useInfiniteQuery`. |
| `hooks/useSendMessage.js` | Mutation sending message (REST + Socket fallback); empty | Necessary | `features/chat/hooks/` | None | **KEEP** | Handles optimistic update and dispatch. |
| `hooks/useTyping.js` | Throttled hook for typing emit and listening; empty | Necessary | `features/chat/hooks/` | `hooks/useSocket.js` | **KEEP** | Encapsulates typing indicator state and timers. |
| `store/chatStore.js` | Zustand store for activeChatId, draft messages, drawer; empty | Necessary | `features/chat/store/` | `messageStore.js` | **KEEP** | Holds client-side active conversation state. |
| `store/messageStore.js` | Store attempting to hold message history; empty | Redundant | `features/chat/store/` | Conflicts with React Query | **REMOVE** | Messages are server state. Storing in Zustand causes state desync. |
| `utils/messageHelpers.js` | Date grouping, bubble formatting, mention parsing; empty | Necessary | `features/chat/utils/` | None | **KEEP** | Helper functions for message rendering. |

### 6.9 Global Hooks (`src/hooks/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `useClickOutside.js` | Detects clicks outside ref for dropdown/modal closing; empty | Necessary | `src/hooks/` | None | **KEEP** | Core reusable UI interaction hook. |
| `useDebounce.js` | Debounces rapidly changing values (search inputs); empty | Necessary | `src/hooks/` | `utils/debounce.js` | **KEEP** | Essential for search inputs and typing indicators. |
| `useInfiniteScroll.js` | IntersectionObserver hook for triggering page fetch; empty | Necessary | `src/hooks/` | `InfiniteScrollLoader.jsx` | **KEEP** | Headless logic for infinite pagination. |
| `useLocalStorage.js` | Syncs state with browser LocalStorage; empty | Necessary | `src/hooks/` | `services/storage/` | **KEEP** | Convenient React hook for persisted UI preferences. |
| `useMediaQuery.js` | Responsive breakpoint detector; empty | Necessary | `src/hooks/` | None | **KEEP** | Required for responsive layout switching (desktop vs mobile). |
| `useOnlineStatus.js` | Listens to browser `navigator.onLine` events; empty | Necessary | `src/hooks/` | None | **KEEP** | Alerts user when internet connectivity drops. |
| `usePagination.js` | Standard page/limit calculation hook; empty | Optional | `src/hooks/` | React Query handles pagination | **REVIEW FURTHER** | If React Query `useInfiniteQuery` is used for all lists, a custom pagination hook is redundant. |
| `useSocket.js` | Hook providing typed access to socket instance; empty | Necessary | `src/hooks/` | `SocketProvider.jsx` | **KEEP** | Primary developer interface to WebSocket methods. |

### 6.10 Pages (`src/pages/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `ChatPage.jsx` | Main routed chat application view; empty | Necessary | `src/pages/` | None | **KEEP** | Primary destination route for authenticated users. |
| `ForgotPasswordPage.jsx`| Route view for requesting password reset; empty | Necessary | `src/pages/` | None | **KEEP** | Public auth view. |
| `LoginPage.jsx` | Route view for user login; empty | Necessary | `src/pages/` | None | **KEEP** | Public auth view. |
| `NotFoundPage.jsx` | 404 error page; empty | Necessary | `src/pages/` | None | **KEEP** | Fallback route for unmatched paths. |
| `ProfilePage.jsx` | Route view for user profile display and edit; empty | Necessary | `src/pages/` | None | **KEEP** | Authenticated user profile view. |
| `RegisterPage.jsx` | Route view for new user sign up; empty | Necessary | `src/pages/` | None | **KEEP** | Public auth view. |
| `ResetPasswordPage.jsx` | Route view for entering reset OTP and new password; empty | Necessary | `src/pages/` | None | **KEEP** | Public auth view. |
| `SettingsPage.jsx` | Route view for system and user settings; empty | Necessary | `src/pages/` | None | **KEEP** | Authenticated settings management view. |
| `UnauthorizedPage.jsx`| 403 Forbidden page for restricted actions; empty | Necessary | `src/pages/` | None | **KEEP** | Shown when role or permission checks fail. |

### 6.11 Infrastructure Services (`src/services/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `api/apiClient.js` | Axios instance setup with base URL and timeouts; empty | Necessary | `services/api/` | Duplicates `axios.js` | **KEEP** | Configured Axios instance with interceptors. |
| `api/axios.js` | Unconfigured raw axios import wrapper; empty | Redundant | `services/api/` | Duplicates `apiClient.js` | **REMOVE** | Having both `axios.js` and `apiClient.js` creates confusion. Use `apiClient.js`. |
| `api/refreshToken.js` | Mutex-locked token refresh queue handler; empty | Necessary | `services/api/` | `features/auth/hooks/useRefreshToken.js` | **KEEP** | Handles 401 interceptor token refresh with request queueing. |
| `socket/reconnectManager.js`| Reconnection backoff and room resubscription logic; empty | Necessary | `services/socket/` | None | **KEEP** | Re-joins active rooms and syncs presence upon reconnection. |
| `socket/socketClient.js` | Socket.io singleton connection factory; empty | Necessary | `services/socket/` | None | **KEEP** | Initializes connection with auth token payload. |
| `socket/socketEvents.js` | Duplicate socket event constants; empty | Redundant | `services/socket/` | Duplicates `constants/socketEvents.js` | **REMOVE** | Constants should live solely in `src/constants/socketEvents.js`. |
| `socket/socketHandlers.js` | Global socket listener registration; empty | Necessary | `services/socket/` | None | **KEEP** | Maps incoming socket packets to React Query updates and toasts. |
| `storage/localStorage.js` | Safe wrapper around `window.localStorage`; empty | Necessary | `services/storage/` | Duplicates `utils/storageHelpers.js` | **MERGE** | Consolidate browser storage operations into `services/storage/`. |
| `storage/sessionStorage.js` | Safe wrapper around `window.sessionStorage`; empty | Necessary | `services/storage/` | Duplicates `utils/storageHelpers.js` | **MERGE** | Consolidate browser storage operations into `services/storage/`. |

### 6.12 Stylesheets (`src/styles/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `src/styles/index.css` | Stylesheet entry point; empty | Necessary | `src/styles/` | Duplicates `src/index.css` | **KEEP** | Canonical CSS entry point containing Tailwind directives. |
| `src/styles/tailwind.css` | Tailwind utility imports; empty | Redundant | `src/styles/` | Overlaps `styles/index.css` | **REMOVE** | Tailwind directives belong in `styles/index.css`. Separate file is unneeded. |
| `src/styles/themes.css` | CSS custom properties for light/dark themes; empty | Necessary | `src/styles/` | None | **KEEP** | Defines color tokens for theme switching. |

### 6.13 Utilities (`src/utils/`)

| File Path | Role & Current State | Necessity | Current Location | Conflicts / Duplications | Classification | Justification |
|---|---|---|---|---|---|---|
| `debounce.js` | Pure debounce implementation; empty | Necessary | `src/utils/` | Overlaps `hooks/useDebounce.js` | **KEEP** | Pure function utility; hook consumes this utility. |
| `errorHandler.js` | Translates backend `errorCode` to human strings; empty | Necessary | `src/utils/` | None | **KEEP** | Maps backend `ERROR_CODES` (`AUTH_007`, `SYS_002`) to UI messages. |
| `fileHelpers.js` | Validates file size, MIME type, generates preview URLs; empty | Necessary | `src/utils/` | None | **KEEP** | Validates media against backend upload constraints. |
| `formatDate.js` | Formats timestamps into human relative strings; empty | Necessary | `src/utils/` | Overlaps `formatTime.js` | **MERGE** | Merge `formatDate.js` and `formatTime.js` into `dateUtils.js`. |
| `formatTime.js` | Formats clock times; empty | Redundant | `src/utils/` | Overlaps `formatDate.js` | **MERGE** | Merge into `dateUtils.js`. |
| `logger.js` | Client-side console logging abstraction; empty | Necessary | `src/utils/` | None | **KEEP** | Disables logs in production builds. |
| `scrollHelpers.js` | Smooth scrolling and bottom pinning helpers; empty | Necessary | `src/utils/` | None | **KEEP** | Crucial for keeping message timeline pinned to bottom. |
| `storageHelpers.js` | Storage serialization helpers; empty | Redundant | `src/utils/` | Duplicates `services/storage/` | **REMOVE** | Duplicates `services/storage/localStorage.js`. |
| `validators.js` | Form validation regexes (email, password rules); empty | Necessary | `src/utils/` | None | **KEEP** | Enforces frontend validation matching backend Joi schemas. |

---

## 7. Frontend ↔ Backend Mapping

The table below maps every backend engine to its corresponding frontend architectural layer:

| Backend Capability | Backend Routes / Controllers | Frontend API Adapter | Frontend Hooks | Frontend Store / State | Frontend Component Layer | Mapping Assessment |
|---|---|---|---|---|---|---|
| **Authentication** | `POST /auth/register`<br>`POST /auth/login`<br>`POST /auth/refresh-token`<br>`POST /auth/logout`<br>`POST /auth/forgot-password` | `features/auth/api/authApi.js` | `useAuth`<br>`useLogin`<br>`useRegister` | `authStore.js` (JWT, user profile, deviceId) | `features/auth/components/*`<br>`pages/LoginPage.jsx`<br>`pages/RegisterPage.jsx` | **Complete concept**; requires CSRF integration and hook consolidation. |
| **Multi-Device Sessions** | `GET /sessions`<br>`GET /sessions/current`<br>`DELETE /sessions/:sessionId`<br>`DELETE /sessions/others` | **Missing** (`features/session/api/sessionApi.js`) | **Missing** (`useSessions`) | React Query Cache | **Missing** (`SessionListModal`, `DeviceCard`) in components | **Missing Pieces**. Backend has full multi-device engine; frontend has no session feature module. |
| **User & Relations** | `GET /users/search`<br>`GET /users/recent-contacts`<br>`POST /users/:id/block`<br>`POST /users/:id/mute` | `features/user/api/userApi.js` | `useUserSearch`<br>`useRecentContacts` | React Query Cache | `UserMenu.jsx`<br>`ContactSearch.jsx` | **Appropriate**; components must be moved from global tree into feature. |
| **Profile** | `GET /profile/me`<br>`PATCH /profile/update`<br>`DELETE /profile/avatar` | **Missing** (`features/profile/api/profileApi.js`) | **Missing** (`useProfile`) | React Query Cache | `components/profile/*`<br>`pages/ProfilePage.jsx` | **Under-Engineered**. Profile components exist without a backing feature slice. |
| **Direct Chats** | `GET /chats`<br>`POST /chats/direct`<br>`GET /chats/:chatId`<br>`PATCH /chats/:chatId/pin` | `features/chat/api/chatApi.js` | `useChats`<br>`useChatDetails` | `chatStore.js` (`activeChatId`) | `features/chat/components/*`<br>`pages/ChatPage.jsx` | **Complete concept**; endpoint paths must be aligned with backend. |
| **Group Chats** | `POST /groups`<br>`GET /groups/:id`<br>`POST /groups/:id/members`<br>`PUT /groups/:id/admins/:userId/promote` | `features/group/api/groupApi.js` | `useGroup`<br>`useGroupMembers` | React Query Cache | `components/group/*` | **Under-Engineered**. Components exist in global tree; feature directory is empty. |
| **Messaging** | `POST /messages`<br>`GET /messages/target/:targetId`<br>`PATCH /messages/:id/edit`<br>`DELETE /messages/:id` | `features/chat/api/messageApi.js` | `useMessages`<br>`useSendMessage` | React Query Cache (Infinite) | `features/chat/components/MessageList.jsx`<br>`MessageBubble.jsx` | **Over-Engineered in State**. `messageStore.js` in Zustand conflicts with React Query. |
| **Notifications** | `GET /notifications`<br>`GET /notifications/unread-count`<br>`PATCH /notifications/:id/read` | `features/notification/api/notificationApi.js` | `useNotifications`<br>`useUnreadCount` | React Query Cache | `components/notifications/*` | **Under-Engineered**. Components exist in global tree; feature directory is empty. |
| **Settings** | `GET /settings`<br>`PATCH /settings/privacy`<br>`PATCH /settings/notifications`<br>`PATCH /settings/appearance` | **Missing** (`features/settings/api/settingsApi.js`) | **Missing** (`useSettings`) | `themeStore.js` + React Query Cache | `components/settings/*`<br>`pages/SettingsPage.jsx` | **Under-Engineered**. Settings components exist without a backing feature slice. |
| **Media Uploads** | `POST /uploads/avatar`<br>`POST /uploads/chat-media`<br>`POST /uploads/voice`<br>`POST /uploads/attachment` | `services/api/uploadApi.js` | `useUpload` | Upload progress in local state | `FileUpload.jsx`<br>`FilePreview.jsx` | **Missing Client Adapter**. Upload logic not centralized; field names must match backend. |
| **Real-Time Sockets** | Socket.IO namespaces, rooms, rate-limited events, presence | `services/socket/socketClient.js` | `useSocket`<br>`useTyping` | `socketHandlers.js` updating React Query | Real-time indicators across chat and navbar | **Appropriate concept**; requires strict event name alignment and BOLA handling. |

---

## 8. Backend Contract Compatibility

The table below contrasts backend contracts against the frontend blueprint assumptions:

| Architecture Domain | Backend Contract (Actual Implementation) | Frontend Blueprint (Observed / Assumed) | Compatibility Status | Required Architectural Alignment |
|---|---|---|---|---|
| **Base API Path** | `/api/v1` (mounted via `app.use("/api/v1", v1Routes)`) | Assumed generic `/api` in `apiConstants.js` | **MISALIGNED** | Define `VITE_API_BASE_URL` with `/api/v1` prefix. |
| **CSRF Protection** | HMAC double-submit cookie (`XSRF-TOKEN` / `__Host-XSRF-TOKEN`), validated via `x-csrf-token` header. Bootstrap at `GET /api/v1/csrf-token`. Session-bound on login. | No CSRF handling in `apiClient.js` or `axios.js`. | **CRITICAL INCOMPATIBILITY** | Bootstrapping interceptor in `apiClient.js` must call `GET /api/v1/csrf-token` on app load and attach `x-csrf-token` header to all mutating HTTP requests. |
| **Auth Headers** | `Authorization: Bearer <accessToken>` | Standard Bearer token assumed. | **COMPATIBLE** | Ensure Axios request interceptor attaches Bearer token from `authStore`. |
| **Device Identification** | Backend `requestContextMiddleware` and `sessionValidation` inspect `x-device-id`, `x-device-name`, and require `deviceId` in `loginDto` and `refreshTokenDto`. | Blueprint has no device identity generation. | **CRITICAL INCOMPATIBILITY** | Implement `getOrCreateDeviceId()` in `services/storage/` using `crypto.randomUUID()`. Pass `x-device-id` header in Axios and include `deviceId` in login/refresh bodies. |
| **Request Tracing** | `x-request-id` passed in response headers and extracted from requests for log tracing. | Blueprint does not read `x-request-id`. | **MINOR GAP** | Axios response interceptor should capture `x-request-id` on error and display in bug report toast. |
| **Response Envelope** | Success: `{ success: true, statusCode: 200, message: "...", data: { ... } }`<br>Error: `{ success: false, message: "...", errorCode: "...", errors: [] }` | Standard axios responses assumed without unwrap. | **MISALIGNED** | Axios response interceptor should unwrap `response.data.data` for queries and map `response.data.errorCode` on catch. |
| **Rate Limit Behavior** | HTTP 429 with `errorCode: "SYS_002"`, returns `Retry-After` header. | Generic error handling assumed. | **MISALIGNED** | Interceptor must detect 429 and trigger cooldown toast showing remaining seconds from `Retry-After`. |
| **Maintenance Mode** | Global or endpoint-specific 503 with `errorCode: "SYS_001"`. | No maintenance interceptor. | **MISALIGNED** | Global Axios interceptor must catch `SYS_001` and redirect to a maintenance screen or disable specific action buttons. |
| **Direct Chat Route** | `POST /api/v1/chats/direct` (`{ targetUserId }`) | Assumed `POST /api/v1/chats` (`{ userId }`) | **INCOMPATIBLE** | Align `chatApi.createDirectChat` with `/chats/direct` and payload `{ targetUserId }`. |
| **Message Route** | `GET /api/v1/messages/target/:targetId?page=1&limit=50` | Assumed `GET /api/v1/messages/:chatId` | **INCOMPATIBLE** | Align `messageApi.getMessages` to use `/target/:targetId` path. |
| **Upload Multipart Keys** | `avatar`, `coverImage`, `media`, `voiceNote`, `groupIcon`, `document`, `mediaFiles` | Assumed generic `file` key. | **CRITICAL INCOMPATIBILITY** | `uploadService` must use exact FormData key matching each backend endpoint. |
| **Socket Auth Handshake** | `io(URL, { auth: { token: "<accessToken>" } })` | Assumed token in query or headers. | **INCOMPATIBLE** | Initialize Socket.IO with `auth: { token: accessToken }`. |
| **Socket Room Subscriptions** | Client emits `room:join` / `join_active_chats`. Server verifies participant membership before joining (BOLA mitigation). Emits `chat_error` (`CHAT_006`) or `group_error` (`GROUP_002`) on failure. | Assumed automatic broadcast without error handling. | **INCOMPATIBLE** | Socket client must listen for `chat_error` and `group_error` when joining rooms and handle eject gracefully. |
| **Presence Events** | `user:online`, `user:offline` broadcast to `global_presence`. `user:presence_change` emitted by client. | Assumed basic online boolean. | **MISALIGNED** | Support rich presence (`online`, `away`, `busy`, custom status text). |

---

## 9. Duplicate Responsibility Findings

The audit identified multiple duplicate responsibilities across the frontend blueprint:

### 1. Socket Event Constants
- **File A:** `src/constants/socketEvents.js`
- **File B:** `src/services/socket/socketEvents.js`
- **Overlap:** Both files define string constants for Socket.io events (`MESSAGE_RECEIVED`, `USER_ONLINE`, etc.).
- **Cause:** Accidental duplication during initial blueprint setup.
- **Recommendation:** Remove `src/services/socket/socketEvents.js`. Keep `src/constants/socketEvents.js` as the single canonical source of truth.

### 2. HTTP Client Setup
- **File A:** `src/services/api/apiClient.js`
- **File B:** `src/services/api/axios.js`
- **Overlap:** Both files create Axios instance wrappers.
- **Cause:** Indecision on naming conventions for the HTTP adapter.
- **Recommendation:** Delete `src/services/api/axios.js`. Retain `src/services/api/apiClient.js`, configuring it with baseURL, CSRF handling, and token refresh interceptors.

### 3. Browser Storage Abstractions
- **File A:** `src/services/storage/localStorage.js` / `sessionStorage.js`
- **File B:** `src/utils/storageHelpers.js`
- **File C:** `src/hooks/useLocalStorage.js`
- **Overlap:** Three distinct abstraction layers for browser web storage.
- **Cause:** Layered scaffolding without clear ownership.
- **Recommendation:** Remove `src/utils/storageHelpers.js`. Retain `src/services/storage/` for direct storage interactions and `src/hooks/useLocalStorage.js` as a React hook wrapper.

### 4. Message State Ownership
- **File A:** `src/features/chat/store/messageStore.js` (Zustand)
- **File B:** `src/features/chat/hooks/useMessages.js` / `useInfiniteMessages.js` (React Query)
- **Overlap:** Both attempt to own the cache of message history and delivery status.
- **Cause:** Misunderstanding of server state vs client state boundaries.
- **Recommendation:** Delete `messageStore.js`. Let TanStack React Query own message history via `useInfiniteQuery`. Use `chatStore.js` strictly for client-side transient state (active chat ID, input draft text, reply targets).

### 5. Stylesheet Entry Point
- **File A:** `src/index.css` (Root, created by Vite)
- **File B:** `src/styles/index.css` (Created by blueprint)
- **File C:** `src/styles/tailwind.css`
- **Overlap:** Three root stylesheets vying for global style entry.
- **Cause:** Vite template collision with blueprint folders.
- **Recommendation:** Merge all global styles into `src/styles/index.css`. Remove `src/index.css` and `src/styles/tailwind.css`. Import `src/styles/index.css` directly in `src/main.jsx`.

### 6. Date and Time Utilities
- **File A:** `src/utils/formatDate.js`
- **File B:** `src/utils/formatTime.js`
- **Overlap:** Fragmented date-time formatting utilities.
- **Cause:** Over-fragmentation of small utility functions.
- **Recommendation:** Merge into a single `src/utils/dateUtils.js`.

---

## 10. Feature Architecture Review

The current `src/features` directory contains five modules: `auth`, `chat`, `group`, `notification`, and `user`.

```
src/features/
├── auth/          # Justified, but needs component consolidation
├── chat/          # Justified, but remove messageStore
├── group/         # Justified, but currently empty stubs
├── notification/  # Justified, but currently empty stubs
└── user/          # Justified, but currently empty stubs
```

### Evaluation of Features

1. **`features/auth`:** Fully justified. Contains API, hooks, store, and utils. Must incorporate auth UI components (`LoginForm`, `RegisterForm`, etc.) currently marooned in `src/components/auth`.
2. **`features/chat`:** Fully justified. Must absorb chat UI components from `src/components/chat`. Must drop `messageStore.js` in favor of React Query cache.
3. **`features/group`:** Fully justified. Currently consists of empty directories. Must absorb group components (`CreateGroupModal`, `GroupMembers`, etc.) from `src/components/group`.
4. **`features/notification`:** Fully justified. Must absorb notification components from `src/components/notifications`. Empty `store` subfolder should be removed as notifications are server state.
5. **`features/user`:** Fully justified. Manages user search, suggested contacts, and relation controls (block/mute). Empty `store` subfolder should be removed.

### Missing Feature Modules

The backend contains major operational engines that have no corresponding feature directory in the frontend:

1. **`features/session` (CRITICAL):** The backend supports multi-device sessions with remote revocation, session statistics, and device analytics (`/api/v1/sessions`). The frontend must create `features/session` to house session APIs, hooks, and management modals.
2. **`features/profile` (CRITICAL):** User profile retrieval, profile updates, and avatar uploads (`/api/v1/profile`) need a dedicated slice. Profile components are currently stranded in `src/components/profile`.
3. **`features/settings` (CRITICAL):** The backend provides settings management across privacy, appearance, chat, and notification preferences (`/api/v1/settings`). A `features/settings` module is required to absorb components from `src/components/settings`.

---

## 11. Component Architecture Review

The current `src/components` tree contains 8 subfolders:

```
src/components/
├── auth/          # 6 files -> Domain specific
├── chat/          # 20 files -> Domain specific
├── common/        # 15 files -> Reusable design system primitives
├── group/         # 5 files -> Domain specific
├── navbar/        # 3 files -> Shared layout shell components
├── notifications/ # 3 files -> Domain specific
├── profile/       # 4 files -> Domain specific
└── settings/      # 4 files -> Domain specific
```

### Component Placement Assessment

1. **Domain-Specific Components:** The folders `auth/`, `chat/`, `group/`, `notifications/`, `profile/`, and `settings/` represent domain-specific business features. In a clean, scalable architecture, these components should be **colocated** within their respective feature modules:
   - `components/auth/*` → `features/auth/components/*`
   - `components/chat/*` → `features/chat/components/*`
   - `components/group/*` → `features/group/components/*`
   - `components/notifications/*` → `features/notification/components/*`
   - `components/profile/*` → `features/profile/components/*`
   - `components/settings/*` → `features/settings/components/*`

2. **Shared Layout Components:** `src/components/navbar/` (`Navbar.jsx`, `MobileNavbar.jsx`, `UserMenu.jsx`) represents layout shell UI. These components should remain in a shared location, either in `src/components/layout/` or `src/app/layouts/components/`.

3. **Design System Primitives (`src/components/common/`):** All 15 files in `common/` (`Button`, `Modal`, `Input`, `Avatar`, `Spinner`, etc.) are pure, domain-agnostic UI primitives. These files correctly belong in `src/components/common/`. Furthermore, primitives currently misplaced in domain folders should be moved into `common/`:
   - `components/auth/PasswordInput.jsx` → `components/common/PasswordInput.jsx`
   - `components/chat/OnlineStatus.jsx` → `components/common/OnlineStatus.jsx`
   - `components/chat/UnreadBadge.jsx` → `components/common/UnreadBadge.jsx`
   - `components/chat/EmojiPicker.jsx` → `components/common/EmojiPicker.jsx`
   - `components/chat/MediaViewer.jsx` → `components/common/MediaViewer.jsx`

---

## 12. State Management Review

The project incorporates **Zustand** alongside **TanStack React Query**.

### Current Zustand Stores in Blueprint
1. `src/app/store/rootStore.js` (Empty)
2. `src/features/auth/store/authStore.js` (Empty)
3. `src/features/chat/store/chatStore.js` (Empty)
4. `src/features/chat/store/messageStore.js` (Empty)
5. `src/features/group/store/` (Empty folder)
6. `src/features/notification/store/` (Empty folder)
7. `src/features/user/store/` (Empty folder)

### State Architecture Analysis

```
                    ┌─────────────────────────────────────────────────────┐
                    │                   APPLICATION STATE                 │
                    └──────────────────────────┬──────────────────────────┘
                                               │
               ┌───────────────────────────────┴───────────────────────────────┐
               ▼                                                               ▼
┌─────────────────────────────┐                                 ┌─────────────────────────────┐
│        SERVER STATE         │                                 │        CLIENT STATE         │
│   (TanStack React Query)    │                                 │          (Zustand)          │
├─────────────────────────────┤                                 ├─────────────────────────────┤
│ • Conversation list         │                                 │ • Active chat ID            │
│ • Message histories         │                                 │ • Input draft messages      │
│ • User profiles             │                                 │ • Active modal visibility   │
│ • Notification inbox        │                                 │ • Sidebar collapse toggle   │
│ • Group member lists        │                                 │ • Audio recorder status     │
│ • Device session directory  │                                 │ • JWT Access Token in-memory│
└─────────────────────────────┘                                 └─────────────────────────────┘
```

1. **Server-State vs Client-State Boundary:** The primary flaw in the blueprint is planning Zustand stores for `messageStore.js`, `group/store`, `notification/store`, and `user/store`. All of these entities originate on the server and are subject to pagination, caching, revalidation, and background updates. Storing them in Zustand creates duplicate caches that drift out of sync.
2. **`rootStore.js` Anti-Pattern:** Zustand stores are designed to be independent, specialized hooks (e.g., `useAuthStore`, `useChatUIStore`). Creating a combined monolithic `rootStore.js` replicates Redux boilerplate without any of its benefits.
3. **Correct Zustand Ownership:**
   - `authStore`: User identity, access token in memory, device ID, authentication status.
   - `chatStore` (rename to `chatUIStore`): `activeChatId`, input draft buffers per conversation, active reply message object, emoji picker popover state.
   - `themeStore`: Client theme preference (`dark`, `light`, `system`).
   - All server data must be owned exclusively by **TanStack React Query**.

---

## 13. React Query Review

### Current Query Blueprint
- `src/app/providers/QueryProvider.jsx`
- `src/constants/queryKeys.js`

### Architectural Review & Recommendations

1. **Query Key Factory Pattern:** `src/constants/queryKeys.js` must be implemented using a structured query key factory rather than simple string constants to support targeted cache invalidation:

```javascript
// Recommended pattern for src/constants/queryKeys.js
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"],
  },
  chats: {
    all: () => ["chats"],
    list: (filters) => ["chats", "list", filters],
    detail: (chatId) => ["chats", "detail", chatId],
  },
  messages: {
    all: () => ["messages"],
    infinite: (targetId) => ["messages", "infinite", targetId],
  },
  groups: {
    all: () => ["groups"],
    detail: (groupId) => ["groups", "detail", groupId],
    members: (groupId) => ["groups", "members", groupId],
  },
  notifications: {
    all: () => ["notifications"],
    unreadCount: () => ["notifications", "unreadCount"],
  },
  sessions: {
    all: () => ["sessions"],
    current: () => ["sessions", "current"],
  },
  settings: {
    all: () => ["settings"],
  },
};
```

2. **Infinite Pagination for Message History:** The backend route `GET /api/v1/messages/target/:targetId?page=1&limit=50` returns paginated historical messages. The frontend must implement `useInfiniteQuery` with `getNextPageParam` calculating the next page from `response.pagination.totalPages`.
3. **Optimistic Updates:** For message sending, React Query's `onMutate` handler should append an optimistic message to the infinite cache with a temporary `tempId` and a `status: "sending"` flag, reconciling with the server response or socket acknowledgment upon delivery.

---

## 14. Socket Architecture Review

The current Socket.IO blueprint resides in `src/services/socket/` and `src/app/providers/SocketProvider.jsx`.

### Backend Socket Protocol Comparison

```
Client (Browser)                                    Server (Node + Socket.io)
       │                                                       │
       │── Handshake: io(URL, { auth: { token } }) ───────────▶│── Verify JWT, active session, rate limits
       │◀── connect acknowledgment ────────────────────────────│── Joins user_<id>, global_presence
       │                                                       │
       │── emit("join_active_chats") ─────────────────────────▶│── Verifies room authorization (BOLA guard)
       │◀── emit("chat_error", { errorCode: "CHAT_006" }) ────│   (Dispatched if user not participant)
       │                                                       │
       │── emit("message:send", { targetId, content }) ───────▶│── Rate-limited, saved to DB
       │◀── emit("message:delivered", { messageId }) ──────────│── Broadcast to room participants
       │◀── emit("user:online", { userId }) ───────────────────│── Broadcast to global_presence
```

### Architecture Gaps in Blueprint

1. **Handshake Token Passing:** `services/socket/socketClient.js` must obtain the current access token dynamically from `authStore.getState().accessToken` during the connection handshake.
2. **Reconnection & Token Sync:** When the short-lived access token expires and is refreshed by Axios, the socket instance must update its credentials via `socket.auth.token = newAccessToken`. If disconnected, the `reconnectManager.js` must ensure reconnection carries the refreshed token.
3. **BOLA Error Handling:** The backend enforces database-level authorization before allowing a socket into a direct chat or group room (`ChatRepository.isParticipant`, `GroupRepository.isMember`). If unauthorized, the backend emits `chat_error` (`CHAT_006`) or `group_error` (`GROUP_002`). The frontend `socketHandlers.js` must listen for these error events and eject the user from the view with an error toast.
4. **Socket-to-Query Bridge:** In `services/socket/socketHandlers.js`, incoming real-time events must be routed directly to update the TanStack React Query cache:
   - On `message:received` → Append message to `queryKeys.messages.infinite(targetId)` and update last message in `queryKeys.chats.all()`.
   - On `notification:count_updated` → Update `queryKeys.notifications.unreadCount()`.
   - On `session:revoked` → If `revokedSessionId === currentSessionId`, trigger client logout.
   - On `user:online` / `user:offline` → Update presence indicator in contact cache.

---

## 15. Placeholder Analysis

The 150 placeholder files and empty directories in `SAMVOX_FRONTEND` are categorized below into actions for the implementation phase:

### 15.1 CREATE NOW (Essential Foundation)
These files represent the core infrastructure required to establish network connectivity, routing, and basic UI layout:
- `src/constants/apiConstants.js`
- `src/constants/appConstants.js`
- `src/constants/queryKeys.js`
- `src/constants/routes.js`
- `src/constants/socketEvents.js`
- `src/services/api/apiClient.js`
- `src/services/api/refreshToken.js`
- `src/services/socket/socketClient.js`
- `src/services/socket/reconnectManager.js`
- `src/services/socket/socketHandlers.js`
- `src/services/storage/localStorage.js`
- `src/app/providers/QueryProvider.jsx`
- `src/app/providers/SocketProvider.jsx`
- `src/app/providers/ThemeProvider.jsx`
- `src/app/providers/ToastProvider.jsx`
- `src/app/router/AppRouter.jsx`
- `src/app/router/ProtectedRoute.jsx`
- `src/app/router/PublicRoute.jsx`
- `src/app/layouts/AuthLayout.jsx`
- `src/app/layouts/ChatLayout.jsx`
- `src/features/auth/store/authStore.js`
- `src/features/auth/api/authApi.js`
- `src/features/auth/hooks/useAuth.js`
- `src/components/common/*` (Core primitives: Button, Input, Modal, Avatar, Spinner)
- `src/styles/index.css`
- `src/styles/themes.css`
- `src/utils/errorHandler.js`
- `src/utils/validators.js`

### 15.2 CREATE LATER (Deferred to Feature Phases)
These files represent secondary features that depend on core chat and auth being fully functional:
- `src/assets/animations/*` (Add during polish phase)
- `src/assets/sounds/*` (Add during notification audio phase)
- `src/assets/fonts/*` (Add if self-hosted typography is required)
- `src/assets/icons/*` (Add only if custom icons are required beyond icon library)
- `public/manifest.json` (Add during PWA hardening)
- `public/robots.txt` (Add during deployment hardening)
- `src/features/group/utils/*` (Add during group permission phase)
- `src/features/notification/utils/*` (Add during notification phase)
- `src/features/user/utils/*` (Add during contact management phase)

### 15.3 REMOVE (Defective or Redundant Scaffolding)
These files represent structural errors, anti-patterns, or pure duplicates:
- `src/App.css` (Vite starter code)
- `src/vite-env.d.ts` (Unused TypeScript declaration in JavaScript project)
- `src/app/store/rootStore.js` (Zustand anti-pattern)
- `src/features/chat/store/messageStore.js` (Duplicate cache; conflicts with React Query)
- `src/features/group/store/` (Server state belongs in React Query)
- `src/features/notification/store/` (Server state belongs in React Query)
- `src/features/user/store/` (Server state belongs in React Query)
- `src/services/api/axios.js` (Duplicate of `apiClient.js`)
- `src/services/socket/socketEvents.js` (Duplicate of `constants/socketEvents.js`)
- `src/styles/tailwind.css` (Redundant with `styles/index.css`)
- `src/utils/storageHelpers.js` (Duplicate of `services/storage/localStorage.js`)
- `src/assets/hero.png` (Vite boilerplate image)
- `src/assets/react.svg` (Vite boilerplate image)
- `src/assets/vite.svg` (Vite boilerplate image)

---

## 16. Testing Architecture Review

The current test directory is organized into centralized subdirectories:

```
src/tests/
├── components/
├── hooks/
├── setup/
├── stores/
└── utils/
```

### Review & Evaluation

1. **Centralized vs Colocated Testing:** While centralized test folders (`src/tests/components`, `src/tests/hooks`) are acceptable for end-to-end or cross-feature smoke tests, modern React best practices strongly favor **colocated tests** (e.g., `Button.test.jsx` sitting directly alongside `Button.jsx`, and `useAuth.test.js` next to `useAuth.js`). Colocation ensures that when components are moved, refactored, or deleted, their tests accompany them.
2. **Missing Test Infrastructure:**
   - The test setup directory `src/tests/setup/` is empty. It must contain `setupTests.js` to configure `@testing-library/jest-dom` matchers and mock browser APIs (`window.matchMedia`, `IntersectionObserver`, `crypto.randomUUID`).
   - Mock Service Worker (MSW) should be configured in `src/tests/setup/server.js` to intercept REST API requests and mock the completed backend endpoints deterministically during unit tests.
3. **Package Gap:** No test runner is installed. Vitest (`vitest`), `@testing-library/react`, `@testing-library/jest-dom`, and `jsdom` must be installed in `devDependencies`.

---

## 17. Configuration Review

| Configuration File | Role | Observed Status | Assessment & Required Actions |
|---|---|---|---|
| `package.json` | Project manifest | React 19.2.6 installed; no other dependencies | **CRITICAL DEFICIT**. Must install `axios`, `socket.io-client`, `zustand`, `@tanstack/react-query`, `react-router-dom`, `lucide-react`, `clsx`, `tailwind-merge`. In devDependencies, install `tailwindcss`, `postcss`, `autoprefixer`, `vitest`. |
| `package-lock.json` | Lockfile | Matches package.json | Will be regenerated when dependencies are installed. |
| `vite.config.js` | Bundler config | Basic React plugin configured | **MISSING ALIAS**. Must configure path alias `resolve: { alias: { '@': path.resolve(__dirname, './src') } }` to support clean imports. |
| `eslint.config.js` | Linter | Standard flat config | **VALID**. Correctly enforces React Hooks and Refresh rules. |
| `prettier.config.js` | Code formatting | 0 bytes (Empty) | **INCOMPLETE**. Must define standard rules (`semi: true`, `singleQuote: false`, `tabWidth: 2`, `trailingComma: "es5"`). |
| `tailwind.config.js` | Styling system | 0 bytes (Empty) | **INCOMPLETE**. Must define content paths (`["./index.html", "./src/**/*.{js,jsx}"]`), dark mode (`darkMode: "class"`), and custom color tokens. |
| `postcss.config.js` | CSS post-processor | 0 bytes (Empty) | **INCOMPLETE**. Must export Tailwind CSS and Autoprefixer plugins. |
| `jsconfig.json` | Path aliases for IDE | 0 bytes (Empty) | **INCOMPLETE**. Must define `"compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } }`. |
| `index.html` | App HTML shell | Minimal HTML | Update `<title>` from `frontend` to `SAMVOX — Where Conversations Connect`. Include viewport and font meta tags. |
| `README.md` | Repository guide | Default Vite documentation | Replace with SAMVOX frontend architecture documentation and run commands. |
| `.gitignore` | Git exclusions | Standard exclusions | Add `.env.local`, `.env.*.local`, and coverage directories. |
| `.vscode/settings.json` | VS Code settings | Configured | **VALID**. Correctly enforces formatOnSave and excludes node_modules. |

---

## 18. Architecture Risks

1. **React 19 Compatibility Barrier:** `package.json` specifies `"react": "^19.2.6"`. Several third-party React libraries (such as older animation libraries, rich text editors, or virtualized list packages) may enforce peer-dependency requirements on React 18. Every library added to the project must be verified for React 19 compatibility.
2. **CSRF Deadlock on Cold Boot:** If the frontend fails to call `GET /api/v1/csrf-token` before triggering user registration or login, the backend will immediately block the request with a `403 Forbidden` (`CSRF verification failed. Token missing.`). Bootstrapping CSRF token retrieval in the root API layer before any mutated request is fired is mandatory.
3. **Session Context Mismatch (CSRF + Session Binding):** When a user logs in, the backend rotates the CSRF token, binding its payload cryptographically to the newly issued MongoDB session ID (`req.sessionId`). If the frontend caches an old anonymous CSRF token across login, subsequent authenticated POST requests will be rejected by `enforceSessionBinding` with `AUTH_009`. The login handler must update the active CSRF token directly from the login response body.
4. **Token Refresh Race Conditions:** When multiple concurrent API requests trigger a `401 Unauthorized` simultaneously, an uncoordinated refresh implementation will dispatch multiple refresh token calls, triggering the backend's **Token Family Theft Detection** (`AUTH_014`), which revokes all user sessions. The frontend Axios interceptor must implement a strict mutex/queue to dispatch exactly one refresh call and queue all downstream requests until it resolves.
5. **Memory Leaks in Socket Listeners:** In real-time React apps, subscribing to socket events inside components without cleaning them up in `useEffect` return functions causes listeners to accumulate, leading to ghost re-renders, duplicate toasts, and browser memory exhaustion. Subscriptions must be centralized in `SocketProvider` or managed with structured `useSocketEvent` cleanup hooks.
6. **State Desynchronization (Zustand + React Query):** Maintaining duplicate copies of chat messages in both Zustand and React Query creates visual glitches where edited or deleted messages update in one place but remain stale in another. Strictly designating React Query as the single source of truth for server data eliminates this risk.

---

## 19. Recommended Final Architecture

Below is the proposed, production-grade frontend architecture. It unifies domain logic and components into feature slices, cleanly isolates reusable UI primitives, and establishes dedicated modules for all backend engines:

```
src/
├── app/                                # Application Shell & Orchestration
│   ├── layouts/                        # Page Shell Layouts
│   │   ├── AuthLayout.jsx              # Split-screen auth layout
│   │   ├── ChatLayout.jsx              # Responsive 3-pane chat layout
│   │   └── components/                 # Layout-specific components
│   │       ├── Navbar.jsx              # Desktop navigation bar
│   │       ├── MobileNavbar.jsx        # Mobile bottom navigation
│   │       └── UserMenu.jsx            # User profile/settings popover
│   ├── providers/                      # Composed Context Providers
│   │   ├── AppProviders.jsx            # Root composition wrapper
│   │   ├── QueryProvider.jsx           # TanStack Query Client provider
│   │   ├── SocketProvider.jsx          # WebSocket lifecycle provider
│   │   ├── ThemeProvider.jsx           # Dark/Light theme provider
│   │   └── ToastProvider.jsx           # Global notification toast host
│   └── router/                         # Declarative Routing
│       ├── AppRouter.jsx               # createBrowserRouter route tree
│       ├── ProtectedRoute.jsx          # Auth guard (requires login)
│       └── PublicRoute.jsx             # Public guard (redirects if logged in)
│
├── assets/                             # Static Bundled Assets
│   ├── images/                         # Illustrations, empty state graphics
│   └── branding/                       # SAMVOX vector logos and wordmarks
│
├── components/                         # Design System (Pure Primitives)
│   └── common/                         # Domain-agnostic UI kit
│       ├── Avatar.jsx                  # Avatar with fallback initials
│       ├── Button.jsx                  # Variant-driven button
│       ├── ConfirmDialog.jsx           # Destruction confirmation modal
│       ├── Dropdown.jsx                # Popover dropdown menu
│       ├── EmptyState.jsx              # List/view empty state graphic
│       ├── ErrorState.jsx              # Error presentation card
│       ├── FileUpload.jsx              # Drag & drop upload target
│       ├── InfiniteScrollLoader.jsx    # IntersectionObserver sentinel
│       ├── Input.jsx                   # Styled text input
│       ├── Loader.jsx                  # Fullscreen loading overlay
│       ├── MediaViewer.jsx             # Fullscreen lightbox viewer
│       ├── Modal.jsx                   # Accessible modal container
│       ├── OnlineStatus.jsx            # Presence status indicator dot
│       ├── PasswordInput.jsx           # Password input with show/hide
│       ├── SearchInput.jsx             # Input with search/clear icons
│       ├── Skeleton.jsx                # Pulsing placeholder loader
│       ├── Spinner.jsx                 # Vector loading spinner
│       ├── TextArea.jsx                # Auto-expanding textarea
│       ├── Tooltip.jsx                 # Accessible hover tooltip
│       └── UnreadBadge.jsx             # Numeric unread counter pill
│
├── constants/                          # Global Immutables & Configurations
│   ├── apiConstants.js                 # API endpoints & HTTP timeouts
│   ├── appConstants.js                 # Pagination limits, upload sizes
│   ├── queryKeys.js                    # Query key factory functions
│   ├── routes.js                       # Frontend URL path constants
│   └── socketEvents.js                 # Canonical Socket.io event dictionary
│
├── features/                           # Domain-Driven Feature Slices
│   ├── auth/                           # Authentication & Security
│   │   ├── api/authApi.js              # REST endpoints (/api/v1/auth)
│   │   ├── components/                 # Auth UI components
│   │   │   ├── AuthBanner.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   ├── ForgotPasswordForm.jsx
│   │   │   └── ResetPasswordForm.jsx
│   │   ├── hooks/useAuth.js            # Unified auth hook (login, logout)
│   │   ├── store/authStore.js          # In-memory JWT, deviceId, user
│   │   └── utils/authHelpers.js        # Token parser, expiry checks
│   │
│   ├── chat/                           # Conversations & Messaging
│   │   ├── api/
│   │   │   ├── chatApi.js              # /api/v1/chats
│   │   │   └── messageApi.js           # /api/v1/messages
│   │   ├── components/                 # Chat UI components
│   │   │   ├── ChatHeader.jsx
│   │   │   ├── ChatItem.jsx
│   │   │   ├── ChatList.jsx
│   │   │   ├── ChatSearch.jsx
│   │   │   ├── ChatSidebar.jsx
│   │   │   ├── ChatSkeleton.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── EmojiPicker.jsx
│   │   │   ├── FilePreview.jsx
│   │   │   ├── MessageActions.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── MessageSkeleton.jsx
│   │   │   ├── SeenStatus.jsx
│   │   │   └── TypingIndicator.jsx
│   │   ├── hooks/
│   │   │   ├── useChats.js             # Query for conversation list
│   │   │   ├── useMessages.js          # Infinite query for messages
│   │   │   ├── useSendMessage.js       # Optimistic send mutation
│   │   │   └── useTyping.js            # Throttled typing indicator
│   │   ├── store/chatUIStore.js        # activeChatId, draft buffers, drawer
│   │   └── utils/messageHelpers.js     # Timestamp clustering, formatting
│   │
│   ├── group/                          # Group Management
│   │   ├── api/groupApi.js             # /api/v1/groups
│   │   ├── components/                 # Group UI components
│   │   │   ├── AddMembersModal.jsx
│   │   │   ├── CreateGroupModal.jsx
│   │   │   ├── GroupInfoModal.jsx
│   │   │   ├── GroupMembers.jsx
│   │   │   └── GroupSettings.jsx
│   │   └── hooks/                      # Group queries and mutations
│   │       ├── useGroupDetails.js
│   │       └── useGroupMembers.js
│   │
│   ├── notification/                   # User Notifications
│   │   ├── api/notificationApi.js      # /api/v1/notifications
│   │   ├── components/                 # Notification UI components
│   │   │   ├── NotificationDropdown.jsx
│   │   │   └── NotificationItem.jsx
│   │   └── hooks/                      # Notification queries
│   │       ├── useNotifications.js
│   │       └── useUnreadCount.js
│   │
│   ├── profile/                        # User Profiles (NEW SLICE)
│   │   ├── api/profileApi.js           # /api/v1/profile
│   │   ├── components/                 # Profile UI components
│   │   │   ├── EditProfileForm.jsx
│   │   │   ├── ProfileCard.jsx
│   │   │   ├── UserAvatarUpload.jsx
│   │   │   └── UserInfo.jsx
│   │   └── hooks/useProfile.js         # Profile query & update mutation
│   │
│   ├── session/                        # Multi-Device Sessions (NEW SLICE)
│   │   ├── api/sessionApi.js           # /api/v1/sessions
│   │   ├── components/                 # Session UI components
│   │   │   ├── SessionListModal.jsx    # Active hardware devices list
│   │   │   └── DeviceSessionCard.jsx   # Device details & remote revoke
│   │   └── hooks/useSessions.js        # Active sessions query & revoke
│   │
│   ├── settings/                       # System & User Settings (NEW SLICE)
│   │   ├── api/settingsApi.js          # /api/v1/settings
│   │   ├── components/                 # Settings UI components
│   │   │   ├── AccountSettings.jsx     # Password & account deletion
│   │   │   ├── NotificationSettings.jsx# Alert preferences
│   │   │   ├── PrivacySettings.jsx     # Online & read receipts
│   │   │   └── ThemeSettings.jsx       # Appearance & wallpaper
│   │   └── hooks/useSettings.js        # Settings query & mutations
│   │
│   └── user/                           # Contact Discovery & Relations
│       ├── api/userApi.js              # /api/v1/users (search, block, mute)
│       └── hooks/
│           ├── useUserSearch.js        # Debounced contact search query
│           └── useUserRelations.js     # Block and mute mutations
│
├── hooks/                              # Global Reusable Hooks
│   ├── useClickOutside.js              # Popover dismissal
│   ├── useDebounce.js                  # Search debouncing
│   ├── useInfiniteScroll.js            # Sentinel observer
│   ├── useLocalStorage.js              # Persisted preference hook
│   ├── useMediaQuery.js                # Responsive breakpoint listener
│   ├── useOnlineStatus.js              # Browser network status listener
│   └── useSocket.js                    # Typed socket access hook
│
├── pages/                              # Routed Page Views
│   ├── ChatPage.jsx                    # Primary chat application
│   ├── ForgotPasswordPage.jsx          # Password reset request
│   ├── LoginPage.jsx                   # User login
│   ├── NotFoundPage.jsx                # 404 page
│   ├── ProfilePage.jsx                 # User profile
│   ├── RegisterPage.jsx                # Account sign up
│   ├── ResetPasswordPage.jsx           # OTP verification & new password
│   ├── SettingsPage.jsx                # Application settings
│   └── UnauthorizedPage.jsx            # 403 page
│
├── services/                           # Infrastructure Adapters
│   ├── api/                            # HTTP Network Layer
│   │   ├── apiClient.js                # Axios instance, CSRF & auth headers
│   │   ├── refreshToken.js             # Mutex-locked token refresher
│   │   └── uploadApi.js                # Multipart form upload adapter
│   ├── socket/                         # Real-Time WebSocket Layer
│   │   ├── reconnectManager.js         # Reconnection backoff & room sync
│   │   ├── socketClient.js             # Socket.io connection manager
│   │   └── socketHandlers.js           # Incoming packet -> React Query bridge
│   └── storage/                        # Browser Web Storage
│       ├── deviceStorage.js            # Persistent deviceId UUID generator
│       └── localStorage.js             # Safe storage wrapper with fallback
│
├── styles/                             # Global Stylesheet
│   ├── index.css                       # Tailwind directives & CSS reset
│   └── themes.css                      # CSS custom properties (light/dark)
│
├── tests/                              # Global Integration & Setup
│   └── setup/                          # Test harness & MSW mocks
│       ├── setupTests.js               # Jest-DOM matchers & mocks
│       ├── server.js                   # MSW Mock Server setup
│       └── handlers.js                 # Mock HTTP handlers
│
└── utils/                              # Shared Pure Utility Functions
    ├── dateUtils.js                    # Merged date & time formatting
    ├── debounce.js                     # Pure debounce function
    ├── errorHandler.js                 # Backend errorCode -> UI message mapper
    ├── fileHelpers.js                  # File size & MIME validator
    ├── logger.js                       # Environment-aware console logger
    ├── scrollHelpers.js                # Timeline auto-scroll utilities
    └── validators.js                   # Regex validators (email, password)
```

---

## 20. KEEP List

The following 72 files are architecturally sound, serve distinct responsibilities, and should be kept in their current locations:

1. `.env`
2. `.env.example`
3. `.gitignore`
4. `eslint.config.js`
5. `index.html`
6. `jsconfig.json`
7. `package-lock.json`
8. `package.json`
9. `postcss.config.js`
10. `prettier.config.js`
11. `README.md`
12. `tailwind.config.js`
13. `vite.config.js`
14. `.vscode/settings.json`
15. `public/favicon.ico`
16. `public/favicon.svg`
17. `src/main.jsx`
18. `src/App.jsx` (temporary starter; replace with router)
19. `src/app/layouts/AuthLayout.jsx`
20. `src/app/layouts/ChatLayout.jsx`
21. `src/app/providers/QueryProvider.jsx`
22. `src/app/providers/SocketProvider.jsx`
23. `src/app/providers/ThemeProvider.jsx`
24. `src/app/providers/ToastProvider.jsx`
25. `src/app/router/AppRouter.jsx`
26. `src/app/router/ProtectedRoute.jsx`
27. `src/app/router/PublicRoute.jsx`
28. `src/components/common/Avatar.jsx`
29. `src/components/common/Button.jsx`
30. `src/components/common/ConfirmDialog.jsx`
31. `src/components/common/Dropdown.jsx`
32. `src/components/common/EmptyState.jsx`
33. `src/components/common/ErrorState.jsx`
34. `src/components/common/InfiniteScrollLoader.jsx`
35. `src/components/common/Input.jsx`
36. `src/components/common/Modal.jsx`
37. `src/components/common/SearchInput.jsx`
38. `src/components/common/Skeleton.jsx`
39. `src/components/common/Spinner.jsx`
40. `src/components/common/TextArea.jsx`
41. `src/components/common/Tooltip.jsx`
42. `src/components/navbar/MobileNavbar.jsx`
43. `src/components/navbar/Navbar.jsx`
44. `src/components/navbar/UserMenu.jsx`
45. `src/constants/apiConstants.js`
46. `src/constants/appConstants.js`
47. `src/constants/queryKeys.js`
48. `src/constants/routes.js`
49. `src/constants/socketEvents.js`
50. `src/features/auth/api/authApi.js`
51. `src/features/auth/hooks/useAuth.js`
52. `src/features/auth/store/authStore.js`
53. `src/features/auth/utils/authHelpers.js`
54. `src/features/chat/api/chatApi.js`
55. `src/features/chat/api/messageApi.js`
56. `src/features/chat/hooks/useChats.js`
57. `src/features/chat/hooks/useMessages.js`
58. `src/features/chat/hooks/useSendMessage.js`
59. `src/features/chat/hooks/useTyping.js`
60. `src/features/chat/store/chatStore.js` (retain for client UI state)
61. `src/features/chat/utils/messageHelpers.js`
62. `src/hooks/useClickOutside.js`
63. `src/hooks/useDebounce.js`
64. `src/hooks/useInfiniteScroll.js`
65. `src/hooks/useLocalStorage.js`
66. `src/hooks/useMediaQuery.js`
67. `src/hooks/useOnlineStatus.js`
68. `src/hooks/useSocket.js`
69. `src/pages/ChatPage.jsx`
70. `src/pages/ForgotPasswordPage.jsx`
71. `src/pages/LoginPage.jsx`
72. `src/pages/NotFoundPage.jsx`
73. `src/pages/ProfilePage.jsx`
74. `src/pages/RegisterPage.jsx`
75. `src/pages/ResetPasswordPage.jsx`
76. `src/pages/SettingsPage.jsx`
77. `src/pages/UnauthorizedPage.jsx`
78. `src/services/api/apiClient.js`
79. `src/services/api/refreshToken.js`
80. `src/services/socket/reconnectManager.js`
81. `src/services/socket/socketClient.js`
82. `src/services/socket/socketHandlers.js`
83. `src/services/storage/localStorage.js`
84. `src/styles/index.css`
85. `src/styles/themes.css`
86. `src/utils/debounce.js`
87. `src/utils/errorHandler.js`
88. `src/utils/fileHelpers.js`
89. `src/utils/logger.js`
90. `src/utils/scrollHelpers.js`
91. `src/utils/validators.js`

---

## 21. REMOVE List

The following 15 files and empty store directories should be deleted during restructuring to eliminate duplicates, template boilerplate, and anti-patterns:

1. `src/App.css` (Stock Vite boilerplate styling)
2. `src/vite-env.d.ts` (Unused TypeScript declaration in pure JS project)
3. `src/app/store/rootStore.js` (Redux-style monolithic root store; anti-pattern in Zustand)
4. `src/features/chat/store/messageStore.js` (Duplicate cache; conflicts with React Query server state)
5. `src/features/group/store/` (Directory; group data is server state owned by React Query)
6. `src/features/notification/store/` (Directory; notification inbox is server state owned by React Query)
7. `src/features/user/store/` (Directory; user directory is server state owned by React Query)
8. `src/services/api/axios.js` (Duplicate of `services/api/apiClient.js`)
9. `src/services/socket/socketEvents.js` (Duplicate of `constants/socketEvents.js`)
10. `src/styles/tailwind.css` (Redundant; directives live in `styles/index.css`)
11. `src/utils/storageHelpers.js` (Duplicate of `services/storage/localStorage.js`)
12. `src/assets/hero.png` (Stock Vite starter image)
13. `src/assets/react.svg` (Stock React starter vector)
14. `src/assets/vite.svg` (Stock Vite starter vector)
15. `src/index.css` (Root duplicate; styles belong in `src/styles/index.css`)

---

## 22. MERGE List

The following 49 files should be merged or relocated into their appropriate feature slices or common directories:

### A. Auth Domain Merge
- Move `src/components/auth/AuthBanner.jsx` → `src/features/auth/components/AuthBanner.jsx`
- Move `src/components/auth/ForgotPasswordForm.jsx` → `src/features/auth/components/ForgotPasswordForm.jsx`
- Move `src/components/auth/LoginForm.jsx` → `src/features/auth/components/LoginForm.jsx`
- Move `src/components/auth/RegisterForm.jsx` → `src/features/auth/components/RegisterForm.jsx`
- Move `src/components/auth/ResetPasswordForm.jsx` → `src/features/auth/components/ResetPasswordForm.jsx`
- Consolidate `src/features/auth/hooks/useLogin.js`, `useRegister.js`, `useLogout.js` → Inside `src/features/auth/hooks/useAuth.js`
- Merge `src/features/auth/hooks/useRefreshToken.js` → Inside `src/services/api/refreshToken.js` (Axios interceptor)

### B. Chat Domain Merge
- Move `src/components/chat/ChatHeader.jsx` → `src/features/chat/components/ChatHeader.jsx`
- Move `src/components/chat/ChatItem.jsx` → `src/features/chat/components/ChatItem.jsx`
- Move `src/components/chat/ChatList.jsx` → `src/features/chat/components/ChatList.jsx`
- Move `src/components/chat/ChatSearch.jsx` → `src/features/chat/components/ChatSearch.jsx`
- Move `src/components/chat/ChatSidebar.jsx` → `src/features/chat/components/ChatSidebar.jsx`
- Move `src/components/chat/ChatSkeleton.jsx` → `src/features/chat/components/ChatSkeleton.jsx`
- Move `src/components/chat/ChatWindow.jsx` → `src/features/chat/components/ChatWindow.jsx`
- Move `src/components/chat/FilePreview.jsx` → `src/features/chat/components/FilePreview.jsx`
- Move `src/components/chat/MessageActions.jsx` → `src/features/chat/components/MessageActions.jsx`
- Move `src/components/chat/MessageBubble.jsx` → `src/features/chat/components/MessageBubble.jsx`
- Move `src/components/chat/MessageInput.jsx` → `src/features/chat/components/MessageInput.jsx`
- Move `src/components/chat/MessageList.jsx` → `src/features/chat/components/MessageList.jsx`
- Move `src/components/chat/MessageSkeleton.jsx` → `src/features/chat/components/MessageSkeleton.jsx`
- Move `src/components/chat/SeenStatus.jsx` → `src/features/chat/components/SeenStatus.jsx`
- Move `src/components/chat/TypingIndicator.jsx` → `src/features/chat/components/TypingIndicator.jsx`
- Consolidate `src/features/chat/hooks/useInfiniteMessages.js` → Inside `src/features/chat/hooks/useMessages.js`

### C. Common UI Primitive Merge
- Move `src/components/auth/PasswordInput.jsx` → `src/components/common/PasswordInput.jsx`
- Move `src/components/chat/OnlineStatus.jsx` → `src/components/common/OnlineStatus.jsx`
- Move `src/components/chat/UnreadBadge.jsx` → `src/components/common/UnreadBadge.jsx`
- Move `src/components/chat/EmojiPicker.jsx` → `src/components/common/EmojiPicker.jsx`
- Move `src/components/chat/FileUpload.jsx` → `src/components/common/FileUpload.jsx`
- Move `src/components/chat/MediaViewer.jsx` → `src/components/common/MediaViewer.jsx`
- Merge `src/components/common/Loader.jsx` → `src/components/common/Spinner.jsx` (Differentiate full-screen vs inline)

### D. Group Domain Merge
- Move `src/components/group/AddMembersModal.jsx` → `src/features/group/components/AddMembersModal.jsx`
- Move `src/components/group/CreateGroupModal.jsx` → `src/features/group/components/CreateGroupModal.jsx`
- Move `src/components/group/GroupInfoModal.jsx` → `src/features/group/components/GroupInfoModal.jsx`
- Move `src/components/group/GroupMembers.jsx` → `src/features/group/components/GroupMembers.jsx`
- Move `src/components/group/GroupSettings.jsx` → `src/features/group/components/GroupSettings.jsx`

### E. Notification Domain Merge
- Move `src/components/notifications/NotificationBadge.jsx` → `src/features/notification/components/NotificationBadge.jsx`
- Move `src/components/notifications/NotificationDropdown.jsx` → `src/features/notification/components/NotificationDropdown.jsx`
- Move `src/components/notifications/NotificationItem.jsx` → `src/features/notification/components/NotificationItem.jsx`

### F. Profile Domain Merge (New Slice)
- Move `src/components/profile/EditProfileForm.jsx` → `src/features/profile/components/EditProfileForm.jsx`
- Move `src/components/profile/ProfileCard.jsx` → `src/features/profile/components/ProfileCard.jsx`
- Move `src/components/profile/UserAvatarUpload.jsx` → `src/features/profile/components/UserAvatarUpload.jsx`
- Move `src/components/profile/UserInfo.jsx` → `src/features/profile/components/UserInfo.jsx`

### G. Settings Domain Merge (New Slice)
- Move `src/components/settings/AccountSettings.jsx` → `src/features/settings/components/AccountSettings.jsx`
- Move `src/components/settings/NotificationSettings.jsx` → `src/features/settings/components/NotificationSettings.jsx`
- Move `src/components/settings/PrivacySettings.jsx` → `src/features/settings/components/PrivacySettings.jsx`
- Move `src/components/settings/ThemeSettings.jsx` → `src/features/settings/components/ThemeSettings.jsx`

### H. Layout & Storage & Date Merges
- Merge `src/app/layouts/MainLayout.jsx` → Absorb into `ChatLayout.jsx` and `app/layouts/components/`
- Merge `src/services/storage/sessionStorage.js` → Consolidate into `src/services/storage/localStorage.js`
- Merge `src/utils/formatTime.js` into `src/utils/formatDate.js` → Rename to `src/utils/dateUtils.js`

---

## 23. CREATE LATER List

The following files and directories should not be authored now; create them during their dedicated roadmap phase:

1. `src/assets/animations/*` (Create when micro-animations are added)
2. `src/assets/fonts/*` (Create only if Google Fonts CDN is insufficient)
3. `src/assets/icons/*` (Create only if SVGs outside `lucide-react` are needed)
4. `src/assets/sounds/*` (Create when audio notification chimes are implemented)
5. `public/manifest.json` (Create during PWA mobile hardening)
6. `public/robots.txt` (Create during production deployment)
7. `src/features/group/utils/*` (Create when role permission helpers are written)
8. `src/features/notification/utils/*` (Create when notification date grouping is written)
9. `src/features/user/utils/*` (Create when user formatting helpers are needed)
10. `src/features/session/*` (Create during Phase 4 of implementation)
11. `src/features/profile/*` (Create during Phase 10 of implementation)
12. `src/features/settings/*` (Create during Phase 11 of implementation)

---

## 24. Frontend Development Roadmap

The recommended implementation roadmap is structured in 13 sequential phases based on architectural dependencies:

```
Phase 1: Foundation & Tooling Setup
   │
   ▼
Phase 2: Network, CSRF & Device Identity
   │
   ▼
Phase 3: Authentication & Security Engine
   │
   ▼
Phase 4: Multi-Device Session Management
   │
   ▼
Phase 5: Shell Layouts & Design System Primitives
   │
   ▼
Phase 6: Real-Time WebSocket Infrastructure
   │
   ▼
Phase 7: Core Chat & Conversation Inbox
   │
   ▼
Phase 8: Real-Time Messaging & Delivery Status
   │
   ▼
Phase 9: Rich Group Management & Roles
   │
   ▼
Phase 10: User Profile & Media Upload Engine
   │
   ▼
Phase 11: User Settings & Cross-Device Sync
   │
   ▼
Phase 12: Real-Time Notifications & Sound Alerts
   │
   ▼
Phase 13: End-to-End Testing & Production Hardening
```

### Phase Breakdown

#### Phase 1: Foundation & Tooling Setup
- Configure `vite.config.js` with `@` path alias resolution.
- Install dependencies (`axios`, `socket.io-client`, `zustand`, `@tanstack/react-query`, `react-router-dom`, `lucide-react`, `clsx`, `tailwind-merge`).
- Install dev dependencies (`tailwindcss`, `postcss`, `autoprefixer`, `vitest`).
- Configure `tailwind.config.js`, `postcss.config.js`, and `jsconfig.json`.
- Populate `src/styles/index.css` with Tailwind directives and `themes.css` with CSS variables.

#### Phase 2: Network, CSRF & Device Identity
- Implement `deviceStorage.js` with persistent `crypto.randomUUID()` deviceId generation.
- Implement `apiClient.js` Axios instance:
  - Add request interceptor attaching `x-device-id`, `x-device-name`, and `Authorization: Bearer <token>`.
  - Add CSRF bootstrapping interceptor calling `GET /api/v1/csrf-token` and attaching `x-csrf-token`.
  - Add response interceptor unwrap (`response.data.data`).
  - Add response error interceptor with mutex-locked `refreshToken.js` handling 401s and token family safety.

#### Phase 3: Authentication & Security Engine
- Build `authStore.js` (JWT access token in memory, deviceId, user profile).
- Implement `features/auth/api/authApi.js` (register, verify-email, resend-otp, login, logout, password recovery).
- Author `features/auth/hooks/useAuth.js`.
- Construct `features/auth/components` (`LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`).
- Wire `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage` with `AuthLayout`.
- Implement `ProtectedRoute` and `PublicRoute` in `AppRouter`.

#### Phase 4: Multi-Device Session Management
- Create `features/session` slice.
- Implement `sessionApi.js` (`GET /sessions`, `GET /sessions/current`, `DELETE /sessions/:sessionId`, `DELETE /sessions/others`).
- Build `useSessions` hook with TanStack React Query.
- Construct `SessionListModal` and `DeviceSessionCard` showing active hardware, browser, IP, and remote logout button.

#### Phase 5: Shell Layouts & Design System Primitives
- Implement design system primitives in `src/components/common/` (`Button`, `Input`, `Modal`, `Avatar`, `Spinner`, `Dropdown`).
- Construct `AuthLayout.jsx` and `ChatLayout.jsx`.
- Implement navigation components (`Navbar.jsx`, `MobileNavbar.jsx`, `UserMenu.jsx`).

#### Phase 6: Real-Time WebSocket Infrastructure
- Implement `socketClient.js` singleton passing `auth: { token: accessToken }`.
- Build `reconnectManager.js` to handle token rotation and room re-joins.
- Implement `SocketProvider.jsx` and `useSocket.js` hook.
- Implement `socketHandlers.js` to bridge incoming socket events (`user:online`, `session:revoked`, `error`) to React Query cache updates.

#### Phase 7: Core Chat & Conversation Inbox
- Implement `features/chat/api/chatApi.js` (`GET /chats`, `POST /chats/direct`, `/pin`, `/archive`, `/mute`).
- Implement `useChats` hook with React Query.
- Build chat sidebar UI (`ChatSidebar.jsx`, `ChatList.jsx`, `ChatItem.jsx`, `ChatSearch.jsx`).
- Connect socket listeners for `chat:created`, `chat:updated`, and `chat:deleted`.

#### Phase 8: Real-Time Messaging & Delivery Status
- Implement `features/chat/api/messageApi.js` (`GET /target/:targetId`, `POST /messages`, `/edit`, `/seen`, `/react`).
- Implement `useMessages` with `useInfiniteQuery` supporting inverted scroll.
- Construct `MessageList.jsx`, `MessageBubble.jsx`, `MessageInput.jsx`, and `MessageActions.jsx`.
- Implement `useSendMessage` with optimistic updates.
- Wire real-time socket events: `message:received`, `message:delivered`, `message:seen`, `typing:start`, `typing:stop`.

#### Phase 9: Rich Group Management & Roles
- Implement `features/group/api/groupApi.js` (`POST /groups`, `/members`, `/admins/:userId/promote`, `/invite`).
- Implement group components (`CreateGroupModal`, `GroupMembers`, `GroupSettings`, `GroupInfoModal`).
- Handle group socket events (`group:member_added`, `group:member_removed`, `group:settings_updated`).

#### Phase 10: User Profile & Media Upload Engine
- Implement `services/api/uploadApi.js` with exact multipart keys (`avatar`, `coverImage`, `media`, `voiceNote`, `document`).
- Implement `features/profile/api/profileApi.js` (`GET /profile/me`, `PATCH /profile/update`, `DELETE /profile/avatar`).
- Build profile components (`EditProfileForm`, `UserAvatarUpload`, `ProfileCard`).
- Wire `ProfilePage.jsx`.

#### Phase 11: User Settings & Cross-Device Sync
- Implement `features/settings/api/settingsApi.js` (`GET /settings`, `PATCH /privacy`, `/notifications`, `/appearance`, `/chat`).
- Build settings components (`AccountSettings`, `PrivacySettings`, `ThemeSettings`, `NotificationSettings`).
- Wire `SettingsPage.jsx`.
- Listen for `settings:updated` and `theme:changed` socket events to sync changes across active devices in real time.

#### Phase 12: Real-Time Notifications & Sound Alerts
- Implement `features/notification/api/notificationApi.js` (`GET /notifications`, `/unread-count`, `PATCH /read-all`).
- Build `NotificationDropdown.jsx` and `NotificationItem.jsx`.
- Wire `notification:new` and `notification:count_updated` socket events.
- Implement optional audio chime on incoming notification.

#### Phase 13: End-to-End Testing & Production Hardening
- Configure Vitest and Mock Service Worker (MSW).
- Author unit tests for auth hooks, session guards, and message formatting.
- Perform audit checklist: verify CSRF double-submit, verify 401 token refresh queue, verify socket BOLA error recovery.
- Build production bundle (`npm run build`) and verify tree-shaking and chunk splits.

---

## 25. Architectural Decisions and Rationale

### 1. Colocating Components within Feature Slices (Feature-Driven Design)
**Decision:** Move domain-specific components (e.g., `LoginForm`, `MessageBubble`) from the global `src/components/` directory into `src/features/<feature>/components/`.  
**Rationale:** In a medium-to-large chat application, keeping presentation components next to their corresponding queries, mutations, and stores drastically reduces cognitive overhead. Global `src/components/` is reserved strictly for generic design-system primitives (`Button`, `Modal`, `Input`).

### 2. Designating TanStack React Query as the Exclusive Server State Owner
**Decision:** Remove `messageStore.js`, `group/store`, and `notification/store`. Let React Query manage all remote data caching.  
**Rationale:** Messages, conversations, notifications, and user profiles originate on the server and are subject to cache invalidation, pagination, and multi-device updates. Managing them inside Zustand results in dual-caching bugs and state desynchronization. Zustand is restricted to client-only transient UI state (`activeChatId`, draft text buffers, modals).

### 3. Mutex-Locked Axios Refresh Interceptor
**Decision:** Centralize refresh token rotation inside `src/services/api/refreshToken.js` with a queued promise lock rather than triggering refresh via React hooks.  
**Rationale:** The SAMVOX backend implements **Token Reuse Detection** (token families). If multiple simultaneous requests fail with 401 and each fires an uncoordinated refresh call, the backend detects token theft and invalidates all user sessions. A queued mutex guarantees that only one refresh request is dispatched, and pending requests wait for the resolved new token.

### 4. Hardware UUID Generation for Multi-Device Session Binding
**Decision:** Generate and persist a client UUID in `localStorage` under `samvox_device_id` on initial launch and attach it to `x-device-id` headers and auth payloads.  
**Rationale:** The backend's multi-device architecture tracks sessions by `userId` + `deviceId`, enforcing a 5-device limit with FIFO eviction and remote revocation. Supplying a deterministic device ID is mandatory for backend session tracking.

### 5. Double-Submit CSRF Bootstrap Interceptor
**Decision:** Introduce a cold-boot CSRF fetcher calling `GET /api/v1/csrf-token` before mutating HTTP requests are sent.  
**Rationale:** The SAMVOX backend strictly verifies that the `x-csrf-token` header matches the signed `XSRF-TOKEN` cookie on all POST/PUT/PATCH/DELETE requests. A dedicated bootstrap step avoids 403 Forbidden errors when the application first loads in a fresh browser session.

---

## 26. Notes for Future Contributors

- **Zero Direct Mongoose Assumptions:** The frontend must never assume backend document shapes match internal MongoDB models. Refer strictly to `SAMVOX_BACKEND/docs/api.docs.md` and `docs/socket.docs.md` for actual DTO response shapes.
- **Strict Error Code Handling:** When handling API errors, switch on `error.response?.data?.errorCode` (e.g., `AUTH_007`, `SYS_002`, `FILE_002`) rather than matching human-readable message strings or raw HTTP status codes.
- **Path Alias Standard:** Always use the `@/` alias for imports (e.g., `import { Button } from "@/components/common/Button"`). Avoid deep relative paths (`../../../../components`).
- **No Unwrapped FormData:** When building upload features, always verify that the multipart key matches the backend route declaration in `uploadRoutes.js`:
  - Avatar: `avatar`
  - Cover Banner: `coverImage`
  - Chat Media: `media`
  - Audio Note: `voiceNote`
  - Group Avatar: `groupIcon`
  - Document: `document`
  - Bulk Images: `mediaFiles`
- **Socket Disconnect on Logout:** Always call `socketClient.disconnect()` on logout to unbind socket registrations on the backend Redis server and prevent ghost notifications.
