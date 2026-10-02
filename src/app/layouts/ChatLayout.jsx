import { Link, NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import Logo from '../../components/common/Logo';
import { useTheme } from '../../hooks/useTheme';
import useAuthStore from '../../features/auth/store/authStore';
import { MessageSquare, User, Settings, LogOut, Sun, Moon, Laptop } from 'lucide-react';

/**
 * ChatLayout
 * Authenticated application shell providing top workspace navigation,
 * real-time status indicators, theme preferences, and session logout.
 */
function ChatLayout() {
  const { theme, setTheme } = useTheme();
  const { logout, user } = useAuthStore();

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      
      {/* =========================================================================
          1. TOP WORKSPACE APPLICATION BAR
         ========================================================================= */}
      <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 flex items-center justify-between shrink-0">
        
        {/* Brand Mark */}
        <div className="flex items-center gap-3">
          <Link to={ROUTES.CHAT} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded">
            <Logo size="sm" />
          </Link>
        </div>

        {/* Center Workspace Navigation Tabs */}
        <nav className="flex items-center gap-1" aria-label="Workspace navigation">
          <NavLink
            to={ROUTES.CHAT}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
          </NavLink>

          <NavLink
            to={ROUTES.PROFILE}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </NavLink>

          <NavLink
            to={ROUTES.SETTINGS}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* Right Action Controls: Theme Switcher & Logout */}
        <div className="flex items-center gap-3">
          
          {/* User Theme Selector (Light / Dark / System) */}
          <div 
            className="inline-flex items-center p-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
            role="radiogroup"
            aria-label="Workspace theme mode"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'light' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="Light Mode"
              aria-label="Light Mode"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'dark' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="Dark Mode"
              aria-label="Dark Mode"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'system' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="Follow System Theme"
              aria-label="Follow System Theme"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Logout Button */}
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--destructive)] transition-colors p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--destructive)]"
            title="Sign Out"
            aria-label="Sign Out of Session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">{user?.displayName || 'Sign Out'}</span>
          </button>

        </div>

      </header>

      {/* =========================================================================
          2. WORKSPACE OUTLET AREA
         ========================================================================= */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

    </div>
  );
}

// ================= EXPORTS =================
export default ChatLayout;
