/**
 * Interactive Profile Avatar Uploader & Removal Control
 * Validates image type/size before dispatching uploadAvatar or deleteAvatar.
 */

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { Spinner } from "@/components/common/Spinner";
import { validateFile } from "@/utils/fileHelpers";

export function UserAvatarUpload({
  avatar,
  name,
  isUploading = false,
  isDeleting = false,
  onUpload,
  onDelete,
}) {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateFile(file, {
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      maxSizeMB: 5,
    });

    if (!check.valid) {
      toast.error(t("profile.invalidAvatarImage"), { description: check.error });
      e.target.value = "";
      return;
    }

    await onUpload?.(file);
    e.target.value = "";
  };

  const isBusy = isUploading || isDeleting;

  return (
    <div className="relative inline-flex items-center">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="relative rounded-full ring-4 ring-[var(--bg-surface)] shadow-md">
        <Avatar size="2xl" src={avatar} name={name || "User"} />

        {isBusy && (
          <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
            <Spinner size="sm" />
          </div>
        )}

        {/* Camera Trigger Button */}
        <button
          type="button"
          disabled={isBusy}
          onClick={() => fileInputRef.current?.click()}
          title={t("profile.uploadAvatar")}
          aria-label={t("profile.uploadAvatar")}
          className="absolute bottom-0.5 right-0.5 p-2 rounded-full bg-[var(--brand-primary)] text-white shadow-md hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>

        {/* Remove Photo Button (Only shown when an avatar exists) */}
        {avatar && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onDelete?.()}
            title={t("profile.removeAvatar")}
            aria-label={t("profile.removeAvatar")}
            className="absolute bottom-0.5 left-0.5 p-1.5 rounded-full bg-rose-600 text-white shadow-md hover:bg-rose-500 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default UserAvatarUpload;