/**
 * Global Theme Provider & DOM Synchronizer
 * Rules:
 * 1. Unauthenticated visitors always receive Light mode.
 * 2. Authenticated users resolve light, dark, or system preference.
 * 3. Keeps documentElement (.dark) and local storage in sync across tabs.
 */

import { useEffect, useState, useMemo, useCallback } from "react";
import { ThemeContext, THEMES, DEFAULT_THEME } from "./themeContext";
import { localStorageService, STORAGE_KEYS } from "@/services/storage/localStorage";
import { authStore } from "@/features/auth/store/authStore";

const MEDIA_QUERY = "(prefers-color-scheme: dark)";

export function ThemeProvider({ children }) {
  const isAuthenticated = authStore((state) => state.isAuthenticated);

  const [theme, setThemeState] = useState(() => {
    return localStorageService.getItem(STORAGE_KEYS.THEME, DEFAULT_THEME);
  });

  const [systemIsDark, setSystemIsDark] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia(MEDIA_QUERY).matches;
  });

  // Real-time OS theme detection
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQueryList = window.matchMedia(MEDIA_QUERY);
    const handleChange = (e) => setSystemIsDark(e.matches);
    mediaQueryList.addEventListener("change", handleChange);
    return () => mediaQueryList.removeEventListener("change", handleChange);
  }, []);

  // Compute effective theme (unauthenticated visitors always receive Light mode)
  const resolvedTheme = useMemo(() => {
    if (!isAuthenticated) {
      return THEMES.LIGHT;
    }
    if (theme === THEMES.SYSTEM) {
      return systemIsDark ? THEMES.DARK : THEMES.LIGHT;
    }
    return theme === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;
  }, [isAuthenticated, theme, systemIsDark]);

  // Synchronize <html> classes and native form color-scheme for Tailwind CSS
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === THEMES.DARK) {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
      root.style.colorScheme = "light";
    }
  }, [resolvedTheme]);

  const setTheme = useCallback((newTheme) => {
    const validThemes = Object.values(THEMES);
    if (!validThemes.includes(newTheme)) return;
    setThemeState(newTheme);
    localStorageService.setItem(STORAGE_KEYS.THEME, newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK);
  }, [resolvedTheme, setTheme]);

  // Cross-tab storage change listener
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === STORAGE_KEYS.THEME && event.newValue) {
        setThemeState(event.newValue);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const contextValue = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;