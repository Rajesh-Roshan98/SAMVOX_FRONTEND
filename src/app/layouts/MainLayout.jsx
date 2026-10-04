import { Outlet } from "react-router-dom";
import Navbar from "@/components/navbar/Navbar";

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Universal Workspace Navigation */}
      <Navbar />

      {/* Scrollable Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;