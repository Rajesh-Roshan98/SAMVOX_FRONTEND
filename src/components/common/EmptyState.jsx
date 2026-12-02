import { isValidElement } from "react";
import { useTranslation } from "react-i18next";
import { Inbox } from "lucide-react";

/**
 * @param {Object} props
 * @param {React.ElementType} [props.icon=Inbox]
 * @param {string} [props.title='Nothing to see here']
 * @param {string} [props.description='No data or activity has been recorded yet.']
 * @param {React.ReactNode} [props.action=null]
 * @param {string} [props.className='']
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action = null,
  className = "",
}) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t("common.emptyTitle");
  return (
    <div
      role="region"
      aria-label={resolvedTitle}
      className={`flex flex-col items-center justify-center p-8 text-center select-none ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)] shadow-xs mb-4">
        {Icon ? (
          isValidElement(Icon) ? (
            Icon
          ) : (
            <Icon className="h-7 w-7" aria-hidden="true" />
          )
        ) : null}
      </div>

      <h3 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
        {resolvedTitle}
      </h3>

      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;