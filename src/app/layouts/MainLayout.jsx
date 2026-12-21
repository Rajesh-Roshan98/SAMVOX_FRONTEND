import { Outlet, useLocation } from "react-router-dom";
import Navbar from "@/components/navbar/Navbar";
import MobileNavbar from "@/components/navbar/MobileNavbar";

export function MainLayout() {
  const location = useLocation();

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Universal App Navigation */}
      <Navbar />

      {/* Scrollable Content Viewport with smooth route transition */}
      <main className="flex-1 w-full p-4 sm:p-6 pb-20 sm:pb-6">
        <div key={location.pathname} className="animate-samvox-fade-up">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation (< 640px) */}
      <MobileNavbar />
    </div>
  );
}

export default MainLayout;
