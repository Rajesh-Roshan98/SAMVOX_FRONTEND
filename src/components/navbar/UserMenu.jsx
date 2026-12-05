import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Settings, LogOut, Laptop } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { authStore } from "@/features/auth/store/authStore";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Dropdown } from "@/components/common/Dropdown";
import { Avatar } from "@/components/common/Avatar";
import { SessionListModal } from "@/features/session/components/SessionListModal";

export function UserMenu({ className = "" }) {
  const navigate = useNavigate();
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const user = authStore((state) => state.user);
  const { logout } = useAuth();

  const { t } = useTranslation();

  const menuItems = [
    {
      label: t("nav.profile"),
      icon: <User className="h-4 w-4" />,
      onClick: () => navigate(ROUTES.PROFILE.BASE),
    },
    {
      label: t("nav.settings"),
      icon: <Settings className="h-4 w-4" />,
      onClick: () => navigate(ROUTES.SETTINGS.BASE),
    },
    {
      label: t("nav.connectedDevices"),
      icon: <Laptop className="h-4 w-4" />,
      onClick: () => setIsSessionModalOpen(true),
    },
    { divider: true },
    {
      label: t("nav.signOut"),
      icon: <LogOut className="h-4 w-4" />,
      destructive: true,
      onClick: async () => {
        await logout();
      },
    },
  ];

  return (
    <>
      <Dropdown
        className={className}
        align="right"
        trigger={
          <button
            type="button"
            aria-label={t("nav.userMenuAriaLabel")}
            className="flex items-center gap-2 rounded-full p-0.5 cursor-pointer transition-all hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Avatar
              size="md"
              src={user?.avatar || user?.avatarUrl || user?.profilePhoto}
              name={user?.name || user?.username || "SAMVOX User"}
              className="ring-2 ring-[var(--brand-primary)]/40 hover:ring-[var(--brand-primary)] transition-all"
            />
          </button>
        }
        items={menuItems}
      />

      <SessionListModal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
      />
    </>
  );
}

export default UserMenu;