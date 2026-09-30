import { Link, NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../features/auth/store/authStore';
import { MessageSquare, User, Settings, LogOut, Sun, Moon, Laptop } from 'lucide-react';

export default function ChatLayout() {
  const { theme, setTheme } = useTheme();
  const { logout, user } = useAuthStore();

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      
      {/* Top Application Nav Shell */}
      <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 flex items-center justify-between shrink-0">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link to={ROUTES.CHAT} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] flex items-center justify-center font-bold text-sm font-mono">
              S
            </div>
            <span className="font-bold text-sm tracking-tight text-[var(--text-primary)] hidden sm:inline">
              {APP_CONFIG.NAME}
            </span>
          </Link>
        </div>

        {/* Center Navigation Links */}
        <nav className="flex items-center gap-1">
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

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'light' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="Light"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'dark' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="Dark"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`p-1 rounded text-xs transition-colors ${
                theme === 'system' ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
              }`}
              title="System"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Sign Out */}
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--destructive)] transition-colors p-1.5 rounded-md"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">{user?.displayName || 'Sign Out'}</span>
          </button>
        </div>

      </header>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

    </div>
  );
}
