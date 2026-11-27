/**
 * Controlled Profile Details Form
 * Validates name, username, and bio against backend profileValidation rules
 * and dispatches only modified fields to PATCH /api/v1/profile/update.
 */

import { useState, useEffect, useMemo } from "react";
import { Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/common/Input";
import { TextArea } from "@/components/common/TextArea";
import { Button } from "@/components/common/Button";
import { APP_CONSTANTS } from "@/constants/appConstants";

const NAME_REGEX = /^[a-zA-Z\s'-]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export function EditProfileForm({ profile, isSaving, onSave }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile || !isDirty) return;

    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedBio = bio.trim();

    const maxBioLength = APP_CONSTANTS?.VALIDATION?.BIO_MAX_LENGTH || 160;

    if (!trimmedName || !NAME_REGEX.test(trimmedName)) {
      toast.error("Name can only contain letters, spaces, hyphens, and apostrophes.");
      return;
    }

    if (!trimmedUsername || !USERNAME_REGEX.test(trimmedUsername)) {
      toast.error(
        "Username must be 3–30 characters using only letters, numbers, and underscores."
      );
      return;
    }

    if (trimmedBio.length > maxBioLength) {
      toast.error(`Bio cannot exceed ${maxBioLength} characters.`);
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

  const bioMax = APP_CONSTANTS?.VALIDATION?.BIO_MAX_LENGTH || 160;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div>
        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          Personal Information
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Update how your name, handle, and bio appear to other SAMVOX members.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Display Name"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Input
          label="Username"
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1">
        <TextArea
          label="Bio"
          placeholder="Write a short bio about yourself..."
          rows={3}
          maxLength={bioMax}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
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
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          Discard
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!isDirty}
          isLoading={isSaving}
        >
          <Save className="w-3.5 h-3.5 mr-1.5" />
          Save Changes
        </Button>
      </div>
    </form>
  );
}

export default EditProfileForm;