import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Lock, KeyRound, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";
import { validators } from "@/utils/validators";
import { userApi } from "@/features/user/api/userApi";
import { rewrapPrivateKeyBackup, isE2EESupported } from "@/services/crypto/e2eeService";

export function ChangePasswordForm() {
  const { t } = useTranslation();
  const { changePassword, isChangingPassword } = useAuth();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};

    if (!formData.currentPassword) {
      errors.currentPassword = t("auth.changePassword.currentRequired");
    }

    const passResult = validators.validatePassword(formData.newPassword);
    if (!passResult.isValid) {
      errors.newPassword = passResult.error;
    } else if (formData.newPassword === formData.currentPassword) {
      errors.newPassword = t("auth.changePassword.mustDiffer");
    }

    if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = t("validation.passwordsMismatch");
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      // Option 2: Silently re-wrap the same E2EE private key with the new password
      if (isE2EESupported()) {
        try {
          const res = await userApi.getKeyBackup();
          const backup = res?.data ?? res;
          if (backup?.ciphertext && backup?.salt && backup?.iv) {
            const rewrapped = await rewrapPrivateKeyBackup(
              backup,
              formData.currentPassword,
              formData.newPassword,
              { backupType: "password" }
            );
            await userApi.saveKeyBackup({ ...rewrapped, backupType: "password", slot: "primary" });
          }
        } catch (cryptoErr) {
          console.warn("[E2EE] Key backup re-wrap skipped:", cryptoErr?.message || cryptoErr);
        }
      }
    } catch (err) {
      if (
        ["INVALID_CREDENTIALS", "INVALID_OLD_PASSWORD", "INVALID_PASSWORD_CONFIRMATION"].includes(
          err?.code
        )
      ) {
        setFieldErrors((prev) => ({ ...prev, currentPassword: err.message }));
      } else if (err?.code === "SAME_PASSWORD_ERROR") {
        setFieldErrors((prev) => ({ ...prev, newPassword: err.message }));
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <PasswordInput
        label={t("auth.changePassword.currentLabel")}
        name="currentPassword"
        placeholder="••••••••"
        autoComplete="current-password"
        value={formData.currentPassword}
        onChange={handleChange}
        error={fieldErrors.currentPassword}
        leftIcon={<KeyRound className="w-4 h-4" />}
        required
      />

      <PasswordInput
        label={t("auth.changePassword.newLabel")}
        name="newPassword"
        placeholder="••••••••"
        autoComplete="new-password"
        value={formData.newPassword}
        onChange={handleChange}
        error={fieldErrors.newPassword}
        leftIcon={<Lock className="w-4 h-4" />}
        required
      />

      <PasswordInput
        label={t("auth.changePassword.confirmLabel")}
        name="confirmPassword"
        placeholder="••••••••"
        autoComplete="new-password"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={fieldErrors.confirmPassword}
        leftIcon={<Lock className="w-4 h-4" />}
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isChangingPassword}
        disabled={
          isChangingPassword ||
          !formData.currentPassword ||
          !formData.newPassword ||
          !formData.confirmPassword
        }
        className="w-full mt-2"
      >
        {t("auth.changePassword.submit")}
      </Button>

      <div className="flex justify-center pt-2">
        <Link
          to={ROUTES.SETTINGS.BASE}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("auth.changePassword.backToSettings")}</span>
        </Link>
      </div>
    </form>
  );
}

export default ChangePasswordForm;
