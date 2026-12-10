import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Link2, Users, ShieldCheck, AlertCircle, Clock, Globe, Lock } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { Avatar } from "@/components/common/Avatar";
import { ROUTE_BUILDERS } from "@/constants/routes";
import { groupApi } from "../api/groupApi";
import { useGroup } from "../hooks/useGroup";

function extractInviteCode(rawInput = "") {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/\/join\/([a-fA-F0-9]{16})\/?$/);
  if (match) return match[1];
  const hexMatch = trimmed.match(/([a-fA-F0-9]{16})$/);
  return hexMatch ? hexMatch[1] : trimmed;
}

export function JoinGroupModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { joinViaInvite, isJoiningViaInvite } = useGroup();

  const [rawInput, setRawInput] = useState("");
  const [preview, setPreview] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const handleClose = () => {
    setRawInput("");
    setPreview(null);
    setErrorMsg("");
    setIsLoadingPreview(false);
    setLiveAnnouncement("");
    onClose?.();
  };

  const inviteCode = extractInviteCode(rawInput);

  const handleLookupPreview = async (e) => {
    e.preventDefault();
    if (!inviteCode) {
      const msg = t("groups.join.codeRequired", "Please enter an invite link or code.");
      setErrorMsg(msg);
      setLiveAnnouncement(msg);
      return;
    }

    setErrorMsg("");
    setPreview(null);
    setIsLoadingPreview(true);
    try {
      const data = await groupApi.getInvitePreview(inviteCode);
      setPreview(data);
      setLiveAnnouncement(t("groups.join.previewLoaded", { name: data?.name, defaultValue: `Loaded preview for ${data?.name}` }));
    } catch (err) {
      const msg = err?.message || t("groups.join.invalidCode", "Invalid or expired invite link.");
      setErrorMsg(msg);
      setLiveAnnouncement(msg);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleJoin = async () => {
    if (!inviteCode || isJoiningViaInvite) return;
    try {
      const res = await joinViaInvite(inviteCode);
      setLiveAnnouncement(
        res?.pendingApproval
          ? t("groups.join.pending", "Join request pending admin approval")
          : t("groups.join.joinedAnnouncement", "Successfully joined group")
      );
      handleClose();
      if (!res?.pendingApproval) {
        const joinedId = res?.id || res?._id || preview?.id;
        if (joinedId) {
          navigate(ROUTE_BUILDERS.chatRoom(joinedId));
        }
      }
    } catch {
      // Toast handled by useGroup
    }
  };

  const isGroupFull = Boolean(preview && preview.memberCount >= preview.maxMembers);
  const isRevoked = preview?.status === "REVOKED";
  const isUnavailable = Boolean(preview?.isExpired || preview?.isUsageExhausted || isRevoked || isGroupFull);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("groups.join.modalTitle", "Join Group via Invite")}
      size="sm"
    >
      <div className="space-y-4">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <form onSubmit={handleLookupPreview} className="space-y-3">
          <Input
            label={t("groups.join.inputLabel", "Invite Link or Code")}
            placeholder={t("groups.join.inputPlaceholder", "Paste invite link or 16-character code")}
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              if (errorMsg) setErrorMsg("");
              if (preview) setPreview(null);
            }}
            error={errorMsg}
            leftIcon={<Link2 className="w-4 h-4" aria-hidden="true" />}
            required
          />

          {!preview && (
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoadingPreview}
              disabled={!inviteCode || isLoadingPreview}
              className="w-full"
            >
              {t("groups.join.previewButton", "Preview Group")}
            </Button>
          )}
        </form>

        {preview && (
          <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/60 space-y-3">
            <div className="flex items-center gap-3">
              <Avatar src={preview.avatar} name={preview.name} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {preview.name}
                  </h4>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] shrink-0">
                    {preview.isPublic ? <Globe className="w-3 h-3" aria-hidden="true" /> : <Lock className="w-3 h-3" aria-hidden="true" />}
                    {preview.isPublic ? t("groups.public", "Public") : t("groups.private", "Private")}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {preview.memberCount} / {preview.maxMembers} {t("groups.members", "members")}
                  </span>
                </p>
              </div>
            </div>

            {preview.description && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {preview.description}
              </p>
            )}

            {!isUnavailable && !preview.isAlreadyMember && !preview.hasPendingRequest && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] px-3 py-2 rounded-lg border border-[var(--border-subtle)]">
                <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                <span>
                  {preview.requireApprovalOnInvite
                    ? t("groups.join.approvalRequired", "Admin approval is required. Your request will be reviewed before you can view messages.")
                    : t("groups.join.instantJoinInfo", "You will join this group immediately.")}
                </span>
              </div>
            )}

            {isUnavailable && (
              <div className="flex items-center gap-2 text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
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
                onClick={() => {
                  handleClose();
                  navigate(ROUTE_BUILDERS.chatRoom(preview.id));
                }}
              >
                {t("groups.join.openChat", "Open Group Chat")}
              </Button>
            ) : preview.hasPendingRequest ? (
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] py-2">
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
          </div>
        )}
      </div>
    </Modal>
  );
}

export default JoinGroupModal;
