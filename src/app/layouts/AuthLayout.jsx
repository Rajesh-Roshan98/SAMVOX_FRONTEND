import { Link, Outlet } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { LogoMark } from "@/components/common/Logo";
import { ArrowLeft } from "lucide-react";

/**
 * AuthLayout
 * Centered container shell for public authentication forms (/login, /register, /forgot-password, /reset-password).
 */
export function AuthLayout() {
  return (
    <div className="min-h-dvh overflow-y-auto flex flex-col justify-between bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* 1. HEADER (Return navigation to landing page) */}
      <header className="sticky top-0 z-40 h-16 w-full px-4 sm:px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between shrink-0">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* 2. AUTHENTICATION CARD CONTAINER */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-4">
        <div className="w-full max-w-md 2xl:max-w-[480px]">
          <div className="p-5 sm:p-7 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
            <div className="flex justify-center mb-3">
              <Link
                to={ROUTES.HOME}
                aria-label="SAMVOX Home"
                className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-xl"
              >
                <LogoMark size={40} />
              </Link>
            </div>
            <Outlet />
          </div>
        </div>
      </main>

      {/* 3. MINIMAL COPYRIGHT FOOTER */}
      <footer className="py-2.5 text-center text-xs text-[var(--text-muted)] shrink-0">
        SAMVOX &bull; Secure Real-Time Workspace
      </footer>
    </div>
  );
}

export default AuthLayout;