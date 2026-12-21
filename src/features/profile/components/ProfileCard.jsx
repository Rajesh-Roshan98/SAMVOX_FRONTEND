/**
 * Top Profile Identity Card
 * Displays cover banner with upload trigger, UserAvatarUpload, display name,
 * @username handle, active presence status, and bio summary.
 */

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import defaultCoverImg from "@/assets/images/default-cover.svg";
import { ImagePlus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { UserAvatarUpload } from "./UserAvatarUpload";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { ImageCropModal } from "@/components/common/ImageCropModal";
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
  const [pendingCoverFile, setPendingCoverFile] = useState(null);

  if (!profile) return null;

  const handleCoverSelect = (e) => {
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

    e.target.value = "";
    setPendingCoverFile(file);
  };

  return (
    <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs">
      {/* Cover Banner */}
      <div className="relative h-32 sm:h-36 w-full rounded-t-2xl overflow-hidden bg-gradient-to-r from-[var(--brand-primary)]/20 via-[var(--brand-primary)]/10 to-[var(--bg-subtle)]">
        <img
          src={profile.coverImage || defaultCoverImg}
          alt={t("profile.coverAlt")}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />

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
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-black/55 text-white backdrop-blur-xs hover:bg-black/70 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          {isUploadingCover ? t("profile.uploading") : t("profile.editCover")}
        </button>
      </div>

      {/* Avatar & Identity Info (Side-by-Side Layout) */}
      <div className="px-5 pb-4">
        <div className="flex items-start gap-4">
          <div className="-mt-10 shrink-0">
            <UserAvatarUpload
              avatar={profile.avatar}
              name={profile.name}
              isUploading={isUploadingAvatar}
              isDeleting={isDeletingAvatar}
              onUpload={onUploadAvatar}
              onDelete={onDeleteAvatar}
            />
          </div>

          <div className="pt-2.5 flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] truncate">
                {profile.name || "SAMVOX Member"}
              </h1>
              {profile.isEmailVerified && (
                <CheckCircle2
                  className="w-4 h-4 text-[var(--brand-primary)] shrink-0"
                  aria-label="Verified account"
                />
              )}

              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                title="Current presence status"
              >
                <OnlineStatus
                  status={profile.presenceStatus || (profile.isOnline ? "online" : "offline")}
                  size="sm"
                  ring={false}
                />
                <span className="capitalize">
                  {profile.statusMessage || profile.presenceStatus || t("profile.activeSession")}
                </span>
              </span>
            </div>

            {profile.username && (
              <p className="text-xs font-mono text-[var(--text-muted)]">
                @{profile.username}
              </p>
            )}

            {profile.bio && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1 max-w-2xl">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      <ImageCropModal
        isOpen={Boolean(pendingCoverFile)}
        file={pendingCoverFile}
        aspect={4}
        cropShape="rect"
        outputWidth={1500}
        outputHeight={375}
        title={t("profile.cropCoverTitle", "Adjust Cover Banner")}
        onCancel={() => setPendingCoverFile(null)}
        onConfirm={async (croppedFile) => {
          setPendingCoverFile(null);
          try {
            await onUploadCover?.(croppedFile);
          } catch {
            // Error toast is handled by useProfile mutation
          }
        }}
      />
    </section>
  );
}

export default ProfileCard;