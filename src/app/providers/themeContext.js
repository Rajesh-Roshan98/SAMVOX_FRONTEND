/**
 * React Theme Context Contract & Definitions
 * Bound to APP_CONSTANTS.SETTINGS.THEMES allowlist
 */

import { createContext } from "react";
import { APP_CONSTANTS } from "@/constants/appConstants";

export const THEMES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const DEFAULT_THEME =
  APP_CONSTANTS.DEFAULTS?.SETTINGS?.appearance?.theme || THEMES.SYSTEM;

export const ThemeContext = createContext(null);