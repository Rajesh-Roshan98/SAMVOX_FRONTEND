import { ShieldAlert, Info, AlertTriangle, CheckCircle } from "lucide-react";

const VARIANTS = {
  info: {
    container: "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/20 text-[var(--brand-primary)]",
    icon: Info,
  },
  warning: {
    container: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
    icon: AlertTriangle,
  },
  error: {
    container: "bg-[var(--destructive)]/10 border-[var(--destructive)]/20 text-[var(--destructive)]",
    icon: ShieldAlert,
  },
  success: {
    container: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    icon: CheckCircle,
  },
};

/**
 * @param {Object} props
 * @param {'info' | 'warning' | 'error' | 'success'} [props.variant='info']
 * @param {string} props.title
 * @param {string} [props.description='']
 * @param {string} [props.className='']
 */
export function AuthBanner({
  variant = "info",
  title,
  description = "",
  className = "",
}) {
  const currentVariant = VARIANTS[variant] || VARIANTS.info;
  const Icon = currentVariant.icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs ${currentVariant.container} ${className}`}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">{title}</p>
        {description && (
          <p className="mt-0.5 opacity-90 leading-relaxed text-[11px]">{description}</p>
        )}
      </div>
    </div>
  );
}

export default AuthBanner;