/**
 * Controlled Profile Details Form
 * Validates name, username, and bio against backend profileValidation rules
 * and dispatches only modified fields to PATCH /api/v1/profile/update.
 */

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Save, RotateCcw } from "lucide-react";
import { Input } from "@/components/common/Input";
import { TextArea } from "@/components/common/TextArea";
import { Button } from "@/components/common/Button";
import { APP_CONSTANTS } from "@/constants/appConstants";

const NAME_REGEX = /^[a-zA-Z\s'-]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export function EditProfileForm({ profile, isSaving, onSave }) {
  const { t } = useTranslation();
  const [prevProfile, setPrevProfile] = useState(profile);
  const [name, setName] = useState(profile?.name || "");
  const [username, setUsername] = useState(profile?.username || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [fieldErrors, setFieldErrors] = useState({});

  if (prevProfile !== profile) {
    setPrevProfile(profile);
    if (profile) {
      setName(profile.name || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
      setFieldErrors({});
    }
  }

  const isDirty = useMemo(() => {
    if (!profile) return false;
    return (
      name.trim() !== (profile.name || "") ||
      username.trim() !== (profile.username || "") ||
      bio.trim() !== (profile.bio || "")
    );
  }, [profile, name, username, bio]);

  const handleReset = () => {
    if (!profile) return;
    setName(profile.name || "");
    setUsername(profile.username || "");
    setBio(profile.bio || "");
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile || !isDirty) return;

    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedBio = bio.trim();

    const maxBioLength = APP_CONSTANTS?.VALIDATION?.BIO_MAX_LENGTH || 150;
    const errors = {};

    if (!trimmedName || !NAME_REGEX.test(trimmedName)) {
      errors.name = t("validation.nameChars");
    }

    if (!trimmedUsername || trimmedUsername.length < 3 || trimmedUsername.length > 30) {
      errors.username = t("validation.usernameLength", {
        min: 3,
        max: 30,
        defaultValue: "Username must be between 3 and 30 characters.",
      });
    } else if (!USERNAME_REGEX.test(trimmedUsername)) {
      errors.username = t(
        "validation.usernameChars",
        "Username may only contain letters, numbers, and underscores."
      );
    }

    if (trimmedBio.length > maxBioLength) {
      errors.bio = t("validation.bioMaxLength", { max: maxBioLength });
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    // Build delta payload matching profileValidation.updateProfileSchema (.min(1))
    const payload = {};
    if (trimmedName !== (profile.name || "")) payload.name = trimmedName;
    if (trimmedUsername !== (profile.username || "")) payload.username = trimmedUsername;
    if (trimmedBio !== (profile.bio || "")) payload.bio = trimmedBio;

    if (Object.keys(payload).length === 0) return;
    await onSave?.(payload);
  };

  const bioMax = APP_CONSTANTS?.VALIDATION?.BIO_MAX_LENGTH || 150;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div>
        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          {t("profile.personalInfo")}
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("profile.personalInfoDesc")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t("profile.displayName")}
          placeholder={t("profile.displayNamePlaceholder")}
          value={name}
          error={fieldErrors.name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: "" }));
          }}
          required
        />

        <Input
          label={t("profile.username")}
          placeholder={t("profile.usernamePlaceholder")}
          helperText={t("profile.usernameHelper", { min: 3, max: 30 })}
          value={username}
          error={fieldErrors.username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (fieldErrors.username) setFieldErrors((prev) => ({ ...prev, username: "" }));
          }}
          required
        />
      </div>

      <div className="space-y-1">
        <TextArea
          label={t("profile.bio")}
          placeholder={t("profile.bioPlaceholder")}
          rows={3}
          maxLength={bioMax}
          value={bio}
          error={fieldErrors.bio}
          onChange={(e) => {
            setBio(e.target.value);
            if (fieldErrors.bio) setFieldErrors((prev) => ({ ...prev, bio: "" }));
          }}
        />
        <p className="text-right text-[11px] text-[var(--text-muted)]">
          {bio.length} / {bioMax}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!isDirty || isSaving}
          onClick={handleReset}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] focus-visible:ring-[var(--brand-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          {t("common.discard")}
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!isDirty}
          isLoading={isSaving}
          className="bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-3.5 h-3.5 mr-1.5" />
          {t("common.save")}
        </Button>
      </div>
    </form>
  );
}

export default EditProfileForm;