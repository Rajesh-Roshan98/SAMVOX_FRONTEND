/**
 * Appearance & Localization Settings Panel
 * Syncs theme ("light" | "dark" | "system"), language, and timeFormat ("12h" | "24h")
 * via PATCH /api/v1/settings/appearance.
 */

import { Sun, Moon, Monitor, Clock, Globe } from "lucide-react";
import { cn } from "@/utils/cn";

const THEME_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Clean bright interface for daylight environments",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-glare dark surfaces for night sessions",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Automatically match your OS appearance",
    icon: Monitor,
  },
];

export function ThemeSettings({ appearance = {}, onUpdate }) {
  const activeTheme = appearance.theme || "system";
  const activeLanguage = appearance.language || "en";
  const activeTimeFormat = appearance.timeFormat || "12hr";

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Appearance & Display
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Customize your color theme, clock format, and interface language across all devices.
        </p>
      </div>

      {/* Theme Selector Cards */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-[var(--text-secondary)]">
          Color Theme
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = activeTheme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdate?.({ theme: opt.value })}
                className={cn(
                  "flex flex-col items-start gap-2 p-3.5 rounded-2xl border text-left transition-all",
                  selected
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 ring-1 ring-[var(--brand-primary)]/30"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50"
                )}
              >
                <div
                  className={cn(
                    "p-2 rounded-xl",
                    selected
                      ? "bg-[var(--brand-primary)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {opt.label}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clock Format & Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-subtle)]">
        <div className="p-3.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Clock className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>Timestamp Format</span>
          </div>
          <select
            value={activeTimeFormat}
            onChange={(e) => onUpdate?.({ timeFormat: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            <option value="12hr">12-hour (e.g., 10:42 AM)</option>
            <option value="24hr">24-hour (e.g., 22:42)</option>
          </select>
        </div>

        <div className="p-3.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Globe className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>Language</span>
          </div>
          <select
            value={activeLanguage}
            onChange={(e) => onUpdate?.({ language: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            <option value="en">English (Default)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default ThemeSettings;