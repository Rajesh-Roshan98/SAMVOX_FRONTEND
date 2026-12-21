# SAMVOX Frontend

> **SAMVOX** (*Samvaad* + *Vox*) — *Where Conversations Connect.*

The web client application for the **SAMVOX** real-time communication platform. Built on React 19, Vite, Tailwind CSS, TanStack React Query, Zustand, and Socket.IO Client, SAMVOX Frontend delivers low-latency one-to-one and group messaging, multi-device session management, media uploads, internationalization, and theme customization.

> 💡 **Looking for the server platform?**  
> - **Backend Repository:** [SAMVOX_BACKEND](https://github.com/Rajesh-Roshan98/SAMVOX_BACKEND)  
> - **Live App URL:** [https://samvox.vercel.app](https://samvox.vercel.app)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Main Capabilities](#main-capabilities)
- [Technology Stack](#technology-stack)
- [Frontend Architecture Overview](#frontend-architecture-overview)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Local Development](#installation-and-local-development)
- [Environment Configuration](#environment-configuration)
- [NPM Scripts](#npm-scripts)
- [Production Build and Deployment](#production-build-and-deployment)
- [Frontend / Backend Integration Overview](#frontend--backend-integration-overview)
- [Testing](#testing)
- [Documentation Index](#documentation-index)

---

## Project Overview

SAMVOX Frontend is a Single Page Application (SPA) organized around a **Feature-Driven Architecture (FDD)**. On cold boot (`src/main.jsx`), it synchronizes operational limits and WebSocket event names from the backend configuration endpoint, restores active sessions via refresh-token rotation, and mounts a multi-layout React Router tree with real-time Socket.IO cache synchronization.

---

## Main Capabilities

- **Public Storefront & Legal Pages:** Landing page, features showcase, security overview, help center with article pages, contact page (`/contact`), privacy policy, and terms of service.
- **Authentication & Account Lifecycle:** Registration, 6-digit email OTP verification, login (with 2FA challenge support), Google & GitHub OAuth redirect flows, password recovery, password change (`/change-password`), step-up identity verification, and 30-day scheduled account deletion.
- **End-to-End Encryption (E2EE):** Browser Web Crypto (`window.crypto.subtle`) ECDH P-256 + AES-GCM (256-bit) message and binary media encryption, IndexedDB non-extractable key storage, and PBKDF2 passphrase-encrypted key backup.
- **Real-Time Messaging & Groups:** Direct 1-on-1 chats and group conversations, group invite preview & join (`/join/:inviteCode`), infinite-scroll message history, message editing/deletion, emoji reactions, pinning, starring, typing indicators, and delivered/seen status receipts.
- **Media Uploads:** Client-side multipart streaming adapters with progress tracking for avatars, cover banners, chat media, voice notes, group icons, and document attachments.
- **User Discovery & Safety:** User search, recent contacts, suggestions, user profile drawer, blocking, muting, and reporting.
- **Notifications & Multi-Device Sessions:** Real-time notification dropdown with unread badge counters, active hardware session list, device naming/trusting, and remote session revocation.
- **Settings, Themes & Internationalization:** Account, privacy, notification, chat, security, and theme preferences (`light`, `dark`, `system`) plus 4 UI languages (`en`, `hi`, `fr`, `de`).

---

## Technology Stack

Verified dependency versions from `package.json`:

| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Library** | React / React DOM | `^19.2.6` | Component rendering and UI composition |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^8.0.12` | Fast HMR dev server and production bundling |
| **Routing** | React Router DOM | `^7.18.4` | Declarative SPA routing and route guards |
| **Server State** | TanStack React Query | `^5.104.0` | Server-state caching, infinite queries, and mutations |
| **Client State** | Zustand | `^5.0.15` | Ephemeral auth/session state and chat UI state |
| **HTTP Client** | Axios | `^1.20.0` | REST communication, interceptors, and upload progress |
| **Real-Time** | Socket.IO Client | `^4.8.4` | Bidirectional WebSocket transport |
| **Styling** | Tailwind CSS / PostCSS | `^4.3.3` / `^8.5.28` | Utility-first styling with CSS theme tokens |
| **i18n** | i18next / react-i18next | `^27.2.10` / `^18.0.3` | Multi-language UI localization |
| **Icons & Toasts** | Lucide React / Sonner | `^1.48.0` / `^2.0.8` | Vector iconography and toast notifications |
| **Emoji Picker** | emoji-picker-react | `^5.3.0` | Interactive emoji selection in chat |
| **Testing** | Vitest / Testing Library | `^5.0.2` / `^16.3.3` | Unit testing with `jsdom` |
| **Linting** | ESLint | `^10.3.0` | Static code analysis and React Hooks rules |

---

## Frontend Architecture Overview

SAMVOX Frontend separates **server state** (managed by TanStack React Query) from **ephemeral client state** (managed by Zustand):

```text
Browser Cold Boot (src/main.jsx)
  ├── GET /api/v1/config/client  ──► Hydrate limits & socket event names
  ├── POST /api/v1/auth/refresh-token ──► Restore in-memory access token
  └── Mount <App />
        ├── QueryProvider (TanStack React Query)
        ├── ThemeProvider (light / dark / system)
        ├── ToastProvider (Sonner)
        ├── SocketProvider (Socket.IO lifecycle + Query cache sync)
        └── AppRouter (LandingLayout, AuthLayout, ChatLayout, MainLayout)
```

> For the detailed architectural breakdown, see [docs/architecture.md](docs/architecture.md).

---

## Project Structure

```text
SAMVOX_FRONTEND/
├── docs/                      # Frontend architecture and integration guides
│   ├── architecture.md        # FDD structure, routing, state, themes, i18n, testing
│   └── integration.md         # API client, CSRF, token refresh, uploads, Socket.IO
├── public/                    # Static public assets (favicon, manifest, robots.txt)
├── src/
│   ├── app/                   # Layouts, root providers, and React Router config
│   ├── assets/                # Fonts, icons, SVG animations, images, and sounds
│   ├── components/            # Shared UI primitives, navbar, and public layouts
│   ├── constants/             # API endpoints, app limits, query keys, routes, socket events
│   ├── data/                  # Static Help Center article content
│   ├── features/              # Feature-Driven domains (api, components, hooks, store, utils)
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── contact/
│   │   ├── group/
│   │   ├── landing/
│   │   ├── notification/
│   │   ├── profile/
│   │   ├── session/
│   │   ├── settings/
│   │   └── user/
│   ├── hooks/                 # Cross-cutting React hooks (debounce, socket, theme, online)
│   ├── i18n/                  # i18next setup and locale JSONs (en, hi, fr, de)
│   ├── pages/                 # Lazy-loaded route page components
│   ├── services/              # Axios client, token refresh, upload API, Socket.IO, crypto, storage
│   ├── styles/                # Global CSS and theme token definitions
│   ├── tests/                 # Vitest setup and unit test suites
│   ├── utils/                 # Formatting, validation, error parsing, and logging helpers
│   ├── App.jsx                # Root provider composition and offline banner
│   └── main.jsx               # Pre-flight bootstrap and React root mount
├── eslint.config.js           # ESLint flat configuration
├── index.html                 # HTML entry point
├── jsconfig.json              # Path alias configuration (@/* -> ./src/*)
├── package.json               # Dependencies and scripts
├── postcss.config.js          # PostCSS pipeline configuration
├── prettier.config.js         # Code formatting rules
├── tailwind.config.js         # Tailwind CSS configuration
├── vercel.json                # Vercel SPA rewrite and security headers
└── vite.config.js             # Vite & Vitest configuration
```

---

## Prerequisites

- **Node.js:** `v18.x` or higher (recommended `v20.x+`)
- **npm:** `v9.x` or higher
- **Running SAMVOX Backend:** Required for authentication, API calls, and WebSocket connections

---

## Installation and Local Development

### 1. Navigate to the Frontend Directory
```bash
cd SAMVOX_FRONTEND
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy the environment template and set your backend API URL:
```bash
cp .env.example .env
```

### 4. Start the Development Server
```bash
npm run dev
```
Vite serves the application locally (default: `http://localhost:5173`).

---

## Environment Configuration

Frontend environment variables are exposed to the browser via Vite's `import.meta.env` prefix (`VITE_*`):

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No (Recommended) | `http://localhost:5000` | Base URL of the SAMVOX Backend server (used to derive REST `/api/v1` and Socket.IO root URLs) |

> [!CAUTION]
> Never store secrets, API keys, or private credentials in `VITE_*` variables. All `VITE_*` values are bundled into public client-side JavaScript.

---

## NPM Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Starts the local Vite development server with HMR. |
| `npm run build` | `vite build` | Produces the optimized production bundle in `dist/`. |
| `npm run preview` | `vite preview` | Previews the production build locally. |
| `npm run lint` | `eslint .` | Runs ESLint across the repository. |
| `npm test` | `vitest` | Runs the Vitest unit test suite. |

---

## Production Build and Deployment

1. Set `VITE_API_BASE_URL` to your production backend origin (e.g., `https://your-backend-domain.com`).
2. Build the static bundle:
   ```bash
   npm run build
   ```
3. Deploy the generated `dist/` directory to your static host (e.g., Vercel). `vercel.json` configures SPA fallback rewrites (`/(.*) -> /index.html`) and response security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

---

## Frontend / Backend Integration Overview

- **In-Memory Access Tokens:** Access tokens are stored strictly in Zustand memory (`authStore`) and attached as `Authorization: Bearer <token>` headers. Sessions persist across reloads via HttpOnly refresh-token cookies.
- **CSRF & Device Headers:** `apiClient` automatically attaches `x-device-id`, `x-device-name`, and `x-csrf-token` (bootstrapped from `GET /api/v1/csrf-token` when needed).
- **Silent Token Refresh:** Concurrent `401` responses are coordinated through a mutex-locked refresh queue (`navigator.locks`) to prevent refresh-token replay collisions.
- **Real-Time Sync:** `SocketProvider` connects with `{ token, deviceId }` in the handshake and updates React Query caches in place as socket events arrive.

> For full integration details, see [docs/integration.md](docs/integration.md).

---

## Testing

Unit tests are implemented using **Vitest** and **React Testing Library** in `src/tests/unit/`, configured in `vite.config.js` with `jsdom` and `src/tests/setup/setupTests.js`:

```bash
npm test
```

---

## Documentation Index

| Document | Description |
| :--- | :--- |
| [docs/architecture.md](docs/architecture.md) | Feature-Driven structure, routing, state management, themes, i18n, and testing |
| [docs/integration.md](docs/integration.md) | REST client, CSRF handling, token refresh, multipart uploads, and Socket.IO sync |
