import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquare, User, Settings } from "lucide-react";
import { ROUTES } from "@/constants/routes";

export function MobileNavbar() {
  const { t } = useTranslation();

  const navItems = [
    { label: t("nav.chats"), to: ROUTES.CHAT.BASE, icon: MessageSquare },
    { label: t("nav.profile"), to: ROUTES.PROFILE.BASE, icon: User },
    { label: t("nav.settings"), to: ROUTES.SETTINGS.BASE, icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 z-30 flex h-14 w-full items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 sm:hidden"
      aria-label={t("nav.mobileAriaLabel")}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 px-3 text-[10px] font-medium transition-colors ${
                isActive
                  ? "text-[var(--brand-primary)] font-semibold"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default MobileNavbar;