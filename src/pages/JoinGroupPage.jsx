import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Users, ShieldCheck, AlertCircle, Clock, ArrowLeft, Globe, Lock } from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/common/Button";
import { ROUTES, ROUTE_BUILDERS } from "@/constants/routes";
import { groupApi } from "@/features/group/api/groupApi";
import { useGroup } from "@/features/group/hooks/useGroup";
import usePageMeta from "@/hooks/usePageMeta";

export function JoinGroupPage() {
  const { inviteCode } = useParams();
  const { t } = useTranslation();
  usePageMeta({ title: "Join Group" });
  const navigate = useNavigate();
  const { joinViaInvite, isJoiningViaInvite } = useGroup();
  const [requested, setRequested] = useState(false);

  const {
    data: preview,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["group-invite-preview", inviteCode],
    queryFn: () => groupApi.getInvitePreview(inviteCode),
    enabled: Boolean(inviteCode),
    retry: false,
  });

  const errorMsg = error
    ? error?.message || t("groups.join.invalidCode", "Invalid or expired invite link.")
    : "";

  const handleJoin = async () => {
    if (!inviteCode || isJoiningViaInvite) return;
    try {
      const res = await joinViaInvite(inviteCode);
      if (res?.pendingApproval) {
        setRequested(true);
        return;
      }
      const joinedId = res?.id || res?._id || preview?.id;
      navigate(joinedId ? ROUTE_BUILDERS.chatRoom(joinedId) : ROUTES.CHAT.BASE, { replace: true });
    } catch {
      // Toast handled by useGroup
    }
  };

  const isGroupFull = Boolean(preview && preview.memberCount >= preview.maxMembers);
  const isRevoked = preview?.status === "REVOKED";
  const isUnavailable = Boolean(preview?.isExpired || preview?.isUsageExhausted || isRevoked || isGroupFull);
  const isPending = requested || Boolean(preview?.hasPendingRequest);

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm space-y-5 text-center">
        {isLoading ? (
          <div className="py-8 space-y-3" role="status" aria-live="polite">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-default)] border-t-[var(--brand-primary)] mx-auto" />
            <p className="text-xs text-[var(--text-muted)]">
              {t("groups.join.loadingPreview", "Loading group invite...")}
            </p>
          </div>
        ) : errorMsg ? (
          <div className="space-y-4 py-4" role="alert">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" aria-hidden="true" />
            <div className="space-y-1">
              <h1 className="text-lg font-bold text-[var(--text-primary)]">
                {t("groups.join.unavailableTitle", "Invite Unavailable")}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">{errorMsg}</p>
            </div>
            <Link
              to={ROUTES.CHAT.BASE}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("common.back", "Back to Chats")}</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center space-y-3">
              <Avatar src={preview.avatar} name={preview.name} size="xl" />
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)]">
                  {preview.name}
                </h1>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1.5 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    {preview.memberCount} / {preview.maxMembers} {t("groups.members", "members")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[11px]">
                    {preview.isPublic ? <Globe className="w-3 h-3" aria-hidden="true" /> : <Lock className="w-3 h-3" aria-hidden="true" />}
                    {preview.isPublic ? t("groups.public", "Public") : t("groups.private", "Private")}
                  </span>
                </div>
              </div>
              {preview.description && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-sm">
                  {preview.description}
                </p>
              )}
            </div>

            {!isUnavailable && !preview.isAlreadyMember && !isPending && (
              <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 rounded-xl border border-[var(--border-subtle)]">
                <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                <span>
                  {preview.requireApprovalOnInvite
                    ? t("groups.join.approvalRequired", "Admin approval is required. Your request will be reviewed before you can view messages.")
                    : t("groups.join.instantJoinInfo", "You will join this group immediately.")}
                </span>
              </div>
            )}

            {isUnavailable && (
              <div className="flex items-center justify-center gap-2 text-xs text-rose-500 bg-rose-500/10 px-3 py-2.5 rounded-xl" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isRevoked
                    ? t("groups.join.revoked", "This invite link has been revoked.")
                    : preview.isExpired
                      ? t("groups.join.expired", "This invite link has expired.")
                      : preview.isUsageExhausted
                        ? t("groups.join.maxUsesReached", "This invite link has reached its usage limit.")
                        : t("groups.join.groupFull", "This group has reached its maximum member capacity.")}
                </span>
              </div>
            )}

            {preview.isAlreadyMember ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => navigate(ROUTE_BUILDERS.chatRoom(preview.id), { replace: true })}
              >
                {t("groups.join.openChat", "Open Group Chat")}
              </Button>
            ) : isPending ? (
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] py-2" role="status">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>{t("groups.join.pending", "Join request pending admin approval")}</span>
              </div>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="md"
                isLoading={isJoiningViaInvite}
                disabled={isUnavailable || isJoiningViaInvite}
                onClick={handleJoin}
                className="w-full"
              >
                {preview.requireApprovalOnInvite
                  ? t("groups.join.requestButton", "Request to Join")
                  : t("groups.join.joinButton", "Join Group")}
              </Button>
            )}

            <div>
              <Link
                to={ROUTES.CHAT.BASE}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("common.back", "Back to Chats")}</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default JoinGroupPage;
