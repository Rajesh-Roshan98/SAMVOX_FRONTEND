/**
 * Protected User Profile Page (/profile)
 * Composes ProfileCard, UserInfo, and EditProfileForm with loading & error states.
 */

import { useTranslation } from "react-i18next";
import { ProfileCard } from "@/features/profile/components/ProfileCard";
import { UserInfo } from "@/features/profile/components/UserInfo";
import { EditProfileForm } from "@/features/profile/components/EditProfileForm";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { Skeleton } from "@/components/common/Skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import usePageMeta from "@/hooks/usePageMeta";

function ProfilePage() {
  const { t } = useTranslation();
  usePageMeta({ title: "Profile" });
  const {
    profile,
    isLoading,
    error,
    refetch,
    updateProfile,
    isUpdatingProfile,
    uploadAvatar,
    isUploadingAvatar,
    uploadCoverImage,
    isUploadingCover,
    deleteAvatar,
    isDeletingAvatar,
  } = useProfile();

  if (isLoading && !profile) {
    return (
      <div className="max-w-4xl 2xl:max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 lg:col-span-2 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="max-w-4xl 2xl:max-w-5xl mx-auto p-4 sm:p-6">
        <ErrorState
          title={t("profile.unableToLoad")}
          message={error.message || t("profile.unableToLoadDesc")}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl 2xl:max-w-5xl mx-auto space-y-6">
      <ProfileCard
        profile={profile}
        isUploadingAvatar={isUploadingAvatar}
        isDeletingAvatar={isDeletingAvatar}
        isUploadingCover={isUploadingCover}
        onUploadAvatar={uploadAvatar}
        onDeleteAvatar={deleteAvatar}
        onUploadCover={uploadCoverImage}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <UserInfo profile={profile} />
        <div className="lg:col-span-2">
          <EditProfileForm
            profile={profile}
            isSaving={isUpdatingProfile}
            onSave={updateProfile}
          />
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;