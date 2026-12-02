import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquare, User, Settings } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import Logo from "@/components/common/Logo";
import { UserMenu } from "./UserMenu";
import { NotificationDropdown } from "@/features/notification/components/NotificationDropdown";

export function Navbar() {
  const { t } = useTranslation();

  const navItems = [
    { label: t("nav.chats"), to: ROUTES.CHAT.BASE, icon: MessageSquare },
    { label: t("nav.profile"), to: ROUTES.PROFILE.BASE, icon: User },
    { label: t("nav.settings"), to: ROUTES.SETTINGS.BASE, icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
      <div className="flex items-center gap-6">
        <Link
          to={ROUTES.CHAT.BASE}
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <Logo size="sm" />
        </Link>

        <nav className="hidden sm:flex items-center gap-1" aria-label={t("nav.desktopAriaLabel")}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <NotificationDropdown />
        <UserMenu />
      </div>
    </header>
  );
}

export default Navbar;