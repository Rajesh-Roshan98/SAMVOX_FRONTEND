import { createContext, useContext } from 'react';

/**
 * Storage key for persisting theme selections across browser sessions
 */
const THEME_STORAGE_KEY = 'samvox_theme';

/**
 * React Context for theme state and dispatchers
 */
const ThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'light',
  setTheme: () => {},
});

/**
 * Custom hook to consume the ThemeContext
 * @throws {Error} if used outside of a ThemeProvider
 */
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// ================= EXPORTS =================
export { THEME_STORAGE_KEY, ThemeContext, useTheme };

