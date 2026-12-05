import { Outlet, useParams } from "react-router-dom";
import Navbar from "@/components/navbar/Navbar";
import MobileNavbar from "@/components/navbar/MobileNavbar";

/**
 * ChatLayout
 * Authenticated application shell providing top workspace navigation,
 * mobile bottom navigation on the chat list, and dynamic viewport height.
 */
export function ChatLayout() {
  const { chatId } = useParams();

  return (
    <div className="h-dvh flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      {/* Universal Workspace Navigation */}
      <Navbar />

      {/* Workspace Timeline Outlet */}
      <main className={`flex-1 overflow-hidden ${!chatId ? "pb-14 sm:pb-0" : ""}`}>
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation when viewing chat list (< 640px) */}
      {!chatId && <MobileNavbar />}
    </div>
  );
}

export default ChatLayout;
