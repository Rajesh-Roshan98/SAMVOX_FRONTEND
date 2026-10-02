import { useEffect, useState } from 'react';
import { ThemeContext, THEME_STORAGE_KEY } from './themeContext';
import useAuthStore from '../../features/auth/store/authStore';

/**
 * ThemeProvider
 * Manages light, dark, and system theme preferences across SAMVOX.
 * 
 * Architectural Rules:
 * 1. Unauthenticated visitors ALWAYS receive the clean Light mode (`resolved = 'light'`)
 *    regardless of their OS device setting (respects the user's explicit directive:
 *    visitors should not be forced into dark mode on landing).
 * 2. Authenticated users can choose 'light', 'dark', or 'system'. In 'system' mode,
 *    it dynamically responds to window.matchMedia changes.
 * 3. Root <html> class and data-theme attribute are synchronized for Tailwind & CSS variables.
 */
function ThemeProvider({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Initialize theme from localStorage or default to 'system'
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'system';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        return stored;
      }
    } catch {
      // Fallback if localStorage is inaccessible (e.g. private browsing security restrictions)
    }
    return 'system';
  });

  const [resolvedTheme, setResolvedTheme] = useState('light');

  // ================= THEME APPLICATION EFFECT =================
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = () => {
      let resolved;

      // Visitors (unauthenticated users) always receive the clean Light mode
      // regardless of their device OS settings.
      if (!isAuthenticated) {
        resolved = 'light';
      } else if (theme === 'dark') {
        resolved = 'dark';
      } else if (theme === 'light') {
        resolved = 'light';
      } else {
        // 'system' mode: authenticated user synchronizes with device preference
        resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }

      setResolvedTheme(resolved);

      if (resolved === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      root.setAttribute('data-theme', resolved);
    };

    applyTheme();

    // Listen for OS system theme changes only when authenticated in 'system' mode
    if (isAuthenticated && theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme, isAuthenticated]);

  // ================= THEME DISPATCH HANDLER =================
  const setTheme = (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark' && newTheme !== 'system') return;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // Ignore storage write errors
    }
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ================= EXPORTS =================
export default ThemeProvider;
