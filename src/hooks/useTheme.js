/**
 * Theme Context Consumer Hook
 * Provides guarded access to the active theme state and updater methods.
 */

import { useContext } from "react";
import { ThemeContext } from "@/app/providers/themeContext";

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "[useTheme] Hook must be invoked within the context of a <ThemeProvider />."
    );
  }

  return context;
}