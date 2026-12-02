/**
 * Top Profile Identity Card
 * Displays cover banner with upload trigger, UserAvatarUpload, display name,
 * @username handle, active presence status, and bio summary.
 */

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ImagePlus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { UserAvatarUpload } from "./UserAvatarUpload";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { validateFile } from "@/utils/fileHelpers";

export function ProfileCard({
  profile,
  isUploadingAvatar,
  isDeletingAvatar,
  isUploadingCover,
  onUploadAvatar,
  onDeleteAvatar,
  onUploadCover,
}) {
  const { t } = useTranslation();
  const coverInputRef = useRef(null);

  if (!profile) return null;

  const handleCoverSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateFile(file, {
      allowedTypes: ["image/jpeg", "image/png", "image/webp"],
      maxSizeMB: 8,
    });

    if (!check.valid) {
      toast.error(t("profile.invalidCoverImage"), { description: check.error });
      e.target.value = "";
      return;
    }

    await onUploadCover?.(file);
    e.target.value = "";
  };

  return (
    <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden shadow-2xs">
      {/* Cover Banner */}
      <div className="relative h-32 sm:h-40 w-full bg-gradient-to-r from-[var(--brand-primary)]/20 via-[var(--brand-primary)]/10 to-[var(--bg-subtle)]">
        {profile.coverImage && (
          <img
            src={profile.coverImage}
            alt={t("profile.coverAlt")}
            className="w-full h-full object-cover"
          />
        )}

        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleCoverSelect}
        />

        <button
          type="button"
          disabled={isUploadingCover}
          onClick={() => coverInputRef.current?.click()}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-black/55 text-white backdrop-blur-xs hover:bg-black/70 disabled:opacity-50 transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          {isUploadingCover ? t("profile.uploading") : t("profile.editCover")}
        </button>
      </div>

      {/* Avatar & Identity Info */}
      <div className="px-5 pb-5">
        <div className="-mt-12 mb-3 flex items-end justify-between gap-4">
          <UserAvatarUpload
            avatar={profile.avatar}
            name={profile.name}
            isUploading={isUploadingAvatar}
            isDeleting={isDeletingAvatar}
            onUpload={onUploadAvatar}
            onDelete={onDeleteAvatar}
          />

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <OnlineStatus
              status={profile.presenceStatus || (profile.isOnline ? "online" : "offline")}
              size="sm"
            />
            <span className="capitalize">
              {profile.statusMessage || profile.presenceStatus || t("profile.activeSession")}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {profile.name || "SAMVOX Member"}
            </h1>
            {profile.isEmailVerified && (
              <CheckCircle2
                className="w-4 h-4 text-[var(--brand-primary)] shrink-0"
                aria-label="Verified account"
              />
            )}
          </div>

          {profile.username && (
            <p className="text-xs font-mono text-[var(--text-muted)]">
              @{profile.username}
            </p>
          )}

          {profile.bio && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-2 max-w-xl">
              {profile.bio}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProfileCard;