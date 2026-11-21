import { useState } from "react";
import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";
import { useNavigate } from "react-router-dom";
import { User, Settings, LogOut, Laptop } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { authStore } from "@/features/auth/store/authStore";
import { Dropdown } from "@/components/common/Dropdown";
import { Avatar } from "@/components/common/Avatar";
import { SessionListModal } from "@/features/session/components/SessionListModal";

export function UserMenu({ className = "" }) {
  const navigate = useNavigate();
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const user = authStore((state) => state.user);
  const logout = authStore((state) => state.logout);

  const menuItems = [
    {
      label: "My Profile",
      icon: <User className="h-4 w-4" />,
      onClick: () => navigate(ROUTES.PROFILE.BASE),
    },
    {
      label: "Account Settings",
      icon: <Settings className="h-4 w-4" />,
      onClick: () => navigate(ROUTES.SETTINGS.BASE),
    },
    {
      label: "Connected Devices",
      icon: <Laptop className="h-4 w-4" />,
      onClick: () => setIsSessionModalOpen(true),
    },
    { divider: true },
    {
      label: "Sign Out",
      icon: <LogOut className="h-4 w-4" />,
      destructive: true,
      onClick: async () => {
        try {
          await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
        } catch {
          // Proceed with client logout even if network is offline
        } finally {
          logout();
          navigate(ROUTES.AUTH.LOGIN);
        }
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
            aria-label="User navigation menu"
            className="flex items-center gap-2 rounded-full p-0.5 transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Avatar
              size="sm"
              src={user?.avatarUrl}
              name={user?.name || user?.username || "SAMVOX User"}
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