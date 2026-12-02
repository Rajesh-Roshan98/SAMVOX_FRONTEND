/**
 * Appearance & Localization Settings Panel
 * Syncs theme ("light" | "dark" | "system"), language, and timeFormat ("12h" | "24h")
 * via PATCH /api/v1/settings/appearance.
 */

import { Sun, Moon, Monitor, Clock, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_UI_LANGUAGES } from "@/i18n";
import { cn } from "@/utils/cn";

const THEME_OPTIONS = [
  {
    value: "light",
    labelKey: "settings.appearance.light",
    descKey: "settings.appearance.lightDesc",
    icon: Sun,
  },
  {
    value: "dark",
    labelKey: "settings.appearance.dark",
    descKey: "settings.appearance.darkDesc",
    icon: Moon,
  },
  {
    value: "system",
    labelKey: "settings.appearance.system",
    descKey: "settings.appearance.systemDesc",
    icon: Monitor,
  },
];

export function ThemeSettings({ appearance = {}, onUpdate }) {
  const { t } = useTranslation();
  const activeTheme = appearance.theme || "system";
  const activeLanguage = SUPPORTED_UI_LANGUAGES.includes(appearance.language)
    ? appearance.language
    : "en";
  const activeTimeFormat = appearance.timeFormat || "12hr";

  const handleLanguageChange = (e) => {
    const selected = e.target.value;
    if (!SUPPORTED_UI_LANGUAGES.includes(selected)) return;
    onUpdate?.({ language: selected });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.appearance.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.appearance.subtitle")}
        </p>
      </div>

      {/* Theme Selector Cards */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-[var(--text-secondary)]">
          {t("settings.appearance.colorTheme")}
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
                    {t(opt.labelKey)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                    {t(opt.descKey)}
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
            <span>{t("settings.appearance.timestampFormat")}</span>
          </div>
          <select
            value={activeTimeFormat}
            onChange={(e) => onUpdate?.({ timeFormat: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            <option value="12hr">{t("settings.appearance.time12h")}</option>
            <option value="24hr">{t("settings.appearance.time24h")}</option>
          </select>
        </div>

        <div className="p-3.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--brand-primary)]" />
              <span>{t("settings.appearance.language")}</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border border-[var(--brand-primary)]/30">
              {t("common.comingSoon")}
            </span>
          </div>
          <select
            value={activeLanguage}
            onChange={handleLanguageChange}
            className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            <option value="en">English (Default)</option>
            <option value="hi" disabled>
              हिन्दी (Hindi) — Coming Soon
            </option>
            <option value="fr" disabled>
              Français (French) — Coming Soon
            </option>
            <option value="de" disabled>
              Deutsch (German) — Coming Soon
            </option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default ThemeSettings;