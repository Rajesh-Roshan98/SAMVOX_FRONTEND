import { Outlet } from "react-router-dom";
import Navbar from "@/components/navbar/Navbar";
import MobileNavbar from "@/components/navbar/MobileNavbar";

export function MainLayout() {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Universal Workspace Navigation */}
      <Navbar />

      {/* Scrollable Content Viewport */}
      <main className="flex-1 w-full p-4 sm:p-6 pb-20 sm:pb-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (< 640px) */}
      <MobileNavbar />
    </div>
  );
}

export default MainLayout;
