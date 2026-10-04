import { Outlet } from "react-router-dom";
import Navbar from "@/components/navbar/Navbar";

/**
 * ChatLayout
 * Authenticated application shell providing top workspace navigation,
 * real-time status indicators, theme preferences, and session logout.
 */
export function ChatLayout() {
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      {/* Universal Workspace Navigation */}
      <Navbar />

      {/* Workspace Timeline Outlet */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}

export default ChatLayout;