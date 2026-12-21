/**
 * Main Protected Real-Time Chat Page (/chat and /chat/:chatId)
 * Coordinates URL params with chatStore and manages responsive split-screen layout
 * with a user-resizable, persisted desktop sidebar (WhatsApp/Telegram style).
 */

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatWindow } from "@/features/chat/components/ChatWindow";
import { OAuthPinBanner } from "@/features/settings/components/OAuthPinBanner";
import { chatStore } from "@/features/chat/store/chatStore";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import usePageMeta from "@/hooks/usePageMeta";

const SIDEBAR_WIDTH_KEY = "samvox_chat_sidebar_width";
const DEFAULT_SIDEBAR_WIDTH = 340;
const MIN_SIDEBAR_WIDTH = 260;
const MAX_SIDEBAR_WIDTH = 520;
const KEYBOARD_STEP = 16;

function clampSidebarWidth(width) {
  const viewportCap =
    typeof window !== "undefined"
      ? Math.max(MIN_SIDEBAR_WIDTH, Math.floor(window.innerWidth * 0.45))
      : MAX_SIDEBAR_WIDTH;
  const effectiveMax = Math.min(MAX_SIDEBAR_WIDTH, viewportCap);
  return Math.min(Math.max(width, MIN_SIDEBAR_WIDTH), effectiveMax);
}

function getInitialSidebarWidth() {
  if (typeof window === "undefined") return DEFAULT_SIDEBAR_WIDTH;
  try {
    const saved = Number(window.localStorage.getItem(SIDEBAR_WIDTH_KEY));
    if (Number.isFinite(saved) && saved > 0) {
      return clampSidebarWidth(saved);
    }
  } catch {
    // Ignore storage access errors
  }
  return clampSidebarWidth(DEFAULT_SIDEBAR_WIDTH);
}

export function ChatPage() {
  const { chatId } = useParams();
  usePageMeta({ title: "Chats" });
  const navigate = useNavigate();
  const setActiveChatId = chatStore((state) => state.setActiveChatId);

  const containerRef = useRef(null);
  const [sidebarWidth, setSidebarWidth] = useState(getInitialSidebarWidth);
  const [isResizing, setIsResizing] = useState(false);

  // Sync URL :chatId param with Zustand chatStore
  useEffect(() => {
    setActiveChatId(chatId || null);
  }, [chatId, setActiveChatId]);

  // Persist user's preferred sidebar width
  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_WIDTH_KEY, String(sidebarWidth));
    } catch {
      // Ignore storage access errors
    }
  }, [sidebarWidth]);

  // Re-clamp width when viewport shrinks
  useEffect(() => {
    const handleWindowResize = () => {
      setSidebarWidth((prev) => clampSidebarWidth(prev));
    };
    window.addEventListener("resize", handleWindowResize, { passive: true });
    return () => window.removeEventListener("resize", handleWindowResize);
  }, []);

  // Dragging behavior (Pointer Events for mouse, trackpad, and stylus)
  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e) => {
      const containerLeft = containerRef.current?.getBoundingClientRect().left ?? 0;
      setSidebarWidth(clampSidebarWidth(e.clientX - containerLeft));
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    document.body.style.cursor = "col-resize";
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isResizing]);

  const handleResizeKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSidebarWidth((prev) => clampSidebarWidth(prev - KEYBOARD_STEP));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSidebarWidth((prev) => clampSidebarWidth(prev + KEYBOARD_STEP));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSidebarWidth(MIN_SIDEBAR_WIDTH);
    } else if (e.key === "End") {
      e.preventDefault();
      setSidebarWidth(clampSidebarWidth(MAX_SIDEBAR_WIDTH));
    }
  }, []);

  const handleResetWidth = useCallback(() => {
    setSidebarWidth(clampSidebarWidth(DEFAULT_SIDEBAR_WIDTH));
  }, []);

  const handleMobileBack = () => {
    setActiveChatId(null);
    navigate(ROUTES.CHAT.BASE);
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-[var(--bg-app)]">
      <OAuthPinBanner />
      <div
        ref={containerRef}
        className={cn(
          "flex-1 min-h-0 w-full flex overflow-hidden",
          isResizing && "select-none"
        )}
      >
      {/* Left Sidebar: Full width on mobile when no chat is open; resizable width on md+ */}
      <div
        style={{ "--chat-sidebar-width": `${sidebarWidth}px` }}
        className={cn(
          "h-full w-full md:w-[var(--chat-sidebar-width)] shrink-0",
          chatId ? "hidden md:block" : "block"
        )}
      >
        <ChatSidebar />
      </div>

      {/* Draggable Resize Handle (Desktop md+ only) */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize chat sidebar"
        aria-valuemin={MIN_SIDEBAR_WIDTH}
        aria-valuemax={MAX_SIDEBAR_WIDTH}
        aria-valuenow={sidebarWidth}
        tabIndex={0}
        onPointerDown={(e) => {
          e.preventDefault();
          setIsResizing(true);
        }}
        onDoubleClick={handleResetWidth}
        onKeyDown={handleResizeKeyDown}
        title="Drag to resize • Double-click to reset"
        className={cn(
          "hidden md:flex relative w-1.5 -ml-[3px] -mr-[3px] z-10 cursor-col-resize items-center justify-center group focus:outline-none shrink-0"
        )}
      >
        <div
          className={cn(
            "h-full w-[2px] transition-colors duration-150",
            isResizing
              ? "bg-[var(--brand-primary)]"
              : "bg-transparent group-hover:bg-[var(--brand-primary)]/70 group-focus-visible:bg-[var(--brand-primary)]"
          )}
        />
      </div>

      {/* Right Chat Viewport: Full width on mobile when a chat is active; flex-1 on desktop */}
      <div
        className={cn(
          "h-full flex-1 min-w-0",
          chatId ? "block" : "hidden md:block"
        )}
      >
        <ChatWindow
          chatId={chatId || null}
          onBack={handleMobileBack}
        />
      </div>
      </div>
    </div>
  );
}

export default ChatPage;
