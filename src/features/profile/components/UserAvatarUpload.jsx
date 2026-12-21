/**
 * Interactive Profile Avatar Uploader & Removal Control
 * Validates image type/size before dispatching uploadAvatar or deleteAvatar.
 */

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { Spinner } from "@/components/common/Spinner";
import { ImageCropModal } from "@/components/common/ImageCropModal";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingCropFile, setPendingCropFile] = useState(null);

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

    e.target.value = "";

    // Preserve animated GIFs directly; open interactive cropper for static images
    if (file.type === "image/gif") {
      await onUpload?.(file);
      return;
    }

    setPendingCropFile(file);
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

      <div className="relative inline-flex items-center justify-center w-20 h-20 aspect-square shrink-0 rounded-full ring-4 ring-[var(--bg-surface)] bg-[var(--bg-surface)] shadow-md">
        <Avatar size="2xl" src={avatar} name={name || "User"} />

        {isBusy && (
          <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
            <Spinner size="sm" />
          </div>
        )}

        {/* Clean Single Action Trigger */}
        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            if (avatar && onDelete) {
              setMenuOpen((prev) => !prev);
            } else {
              fileInputRef.current?.click();
            }
          }}
          title={t("profile.uploadAvatar")}
          aria-label={t("profile.uploadAvatar")}
          className="absolute bottom-0 right-0 w-6 h-6 flex items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] ring-2 ring-[var(--bg-surface)] shadow-md hover:opacity-90 disabled:opacity-50 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
        >
          <Camera className="w-3 h-3" />
        </button>

        {/* Popover Menu for Change / Remove when an avatar exists */}
        {menuOpen && avatar && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute left-full bottom-0 ml-2.5 z-30 w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-lg py-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  fileInputRef.current?.click();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                {t("profile.changePhoto", "Change photo")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete?.();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t("profile.removeAvatar", "Remove photo")}
              </button>
            </div>
          </>
        )}
      </div>

      <ImageCropModal
        isOpen={Boolean(pendingCropFile)}
        file={pendingCropFile}
        aspect={1}
        cropShape="round"
        outputWidth={512}
        outputHeight={512}
        title={t("profile.cropAvatarTitle", "Adjust Profile Photo")}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={async (croppedFile) => {
          setPendingCropFile(null);
          await onUpload?.(croppedFile);
        }}
      />
    </div>
  );
}

export default UserAvatarUpload;