/**
 * Reusable User Row Primitive
 * Used across UserSearchModal, BlockedUsersModal, and Group participant pickers.
 */

import { Avatar } from "@/components/common/Avatar";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { cn } from "@/utils/cn";

export function UserListItem({
  user,
  onClick,
  rightAction = null,
  subtitle = null,
  isSelected = false,
  disabled = false,
  className = "",
}) {
  if (!user) return null;

  const displayName = user.name || user.username || "SAMVOX User";
  const secondaryText =
    subtitle ||
    (user.statusMessage
      ? user.statusMessage
      : user.username
      ? `@${user.username}`
      : "");

  const presenceStatus = user.isOnline
    ? user.presenceStatus || "online"
    : "offline";

  const useButton = Boolean(onClick && !rightAction);
  const Wrapper = useButton ? "button" : "div";

  const wrapperProps = useButton
    ? { type: "button", onClick, disabled }
    : onClick
    ? {
        role: "button",
        tabIndex: disabled ? -1 : 0,
        "aria-disabled": disabled,
        onClick: disabled ? undefined : onClick,
        onKeyDown: (e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick(e);
          }
        },
      }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={cn(
        "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150",
        onClick && !disabled && "hover:bg-[var(--bg-subtle)] cursor-pointer",
        isSelected && "bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/30",
        disabled && "opacity-60 cursor-not-allowed",
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="relative shrink-0">
          <Avatar
            size="md"
            src={user.avatar || user.avatarUrl}
            name={displayName}
          />
          {typeof user.isOnline === "boolean" && (
            <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-[var(--bg-surface)] rounded-full">
              <OnlineStatus status={presenceStatus} size="sm" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
            {displayName}
          </p>
          {secondaryText && (
            <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
              {secondaryText}
            </p>
          )}
        </div>
      </div>

      {rightAction && (
        <div
          className="shrink-0 ml-2"
          onClick={(e) => e.stopPropagation()}
        >
          {rightAction}
        </div>
      )}
    </Wrapper>
  );
}

export default UserListItem;