import { forwardRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Input } from "./Input";

/**
 * @param {Object} props
 * @param {string} [props.label='Password']
 * @param {boolean} [props.showToggle=true]
 * @param {boolean} [props.showLockIcon=true]
 * @param {string} [props.autoComplete='current-password']
 */
export const PasswordInput = forwardRef(function PasswordInput(
  {
    label,
    showToggle = true,
    showLockIcon = true,
    autoComplete = "current-password",
    ...props
  },
  ref
) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const resolvedLabel = label ?? t("auth.login.passwordLabel");

  const toggleVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const EyeButton = showToggle ? (
    <button
      type="button"
      onClick={toggleVisibility}
      aria-label={showPassword ? t("auth.password.hide") : t("auth.password.show")}
      className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  ) : null;

  return (
    <Input
      ref={ref}
      label={resolvedLabel}
      type={showPassword ? "text" : "password"}
      autoComplete={autoComplete}
      leftIcon={showLockIcon ? <Lock className="w-4 h-4" /> : null}
      rightIcon={EyeButton}
      {...props}
    />
  );
});

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;