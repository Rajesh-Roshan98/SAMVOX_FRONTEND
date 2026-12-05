/**
 * Main Protected Real-Time Chat Workspace Page (/chat and /chat/:chatId)
 * Coordinates URL params with chatStore and manages responsive split-screen layout.
 */

import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatWindow } from "@/features/chat/components/ChatWindow";
import { chatStore } from "@/features/chat/store/chatStore";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";

export function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const setActiveChatId = chatStore((state) => state.setActiveChatId);

  // Sync URL :chatId param with Zustand chatStore
  useEffect(() => {
    setActiveChatId(chatId || null);
  }, [chatId, setActiveChatId]);

  const handleMobileBack = () => {
    setActiveChatId(null);
    navigate(ROUTES.CHAT.BASE);
  };

  return (
    <div className="h-full w-full flex overflow-hidden bg-[var(--bg-app)]">
      {/* Left Sidebar: Full width on mobile when no chat is open; responsive width on desktop & 4K */}
      <div
        className={cn(
          "h-full w-full md:w-[320px] lg:w-[360px] 2xl:w-[420px] shrink-0",
          chatId ? "hidden md:block" : "block"
        )}
      >
        <ChatSidebar />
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
  );
}

export default ChatPage;