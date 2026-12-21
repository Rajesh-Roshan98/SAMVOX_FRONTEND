/**
 * Individual Timeline Message Card
 * Handles incoming/outgoing styling, sender clustering, quoted replies,
 * media attachments, reactions, tombstoned deletes, delivery ticks, and retry actions.
 */

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Ban,
  Pin,
  Star,
  FileText,
  Download,
  RotateCcw,
  Clock,
  Lock,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { SeenStatus } from "./SeenStatus";
import { MessageActions } from "./MessageActions";
import voiceWaveformSvg from "@/assets/animations/voice-waveform.svg";
import {
  getMessageId,
  resolveMessageDeliveryState,
  findRepliedMessage,
} from "../utils/messageHelpers";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { useDecryptedText } from "../hooks/useDecryptedText";
import { useDecryptedMediaUrl } from "../hooks/useDecryptedMediaUrl";
import { useChats, getChatId } from "../hooks/useChats";
import { formatMessageTime } from "@/utils/dateUtils";
import { formatFileSize } from "@/utils/fileHelpers";
import { cn } from "@/utils/cn";

export function MessageBubble({
  message,
  allMessages = [],
  currentUserId,
  isGroupChat = false,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onPin,
  onStar,
  onRetry,
  onOpenMedia,
}) {
  const { t } = useTranslation();
  const {
    isOwn = false,
    isFirstInCluster = true,
    isLastInCluster = true,
  } = message._meta || {};

  const messageId = getMessageId(message);
  const deliveryState = resolveMessageDeliveryState(message);
  const repliedMessage = useMemo(
    () => findRepliedMessage(message.replyTo, allMessages),
    [message.replyTo, allMessages]
  );

  const senderName =
    message.sender?.name || message.sender?.username || "Participant";
  const senderAvatar = message.sender?.avatar || null;

  const isStarred =
    Array.isArray(message.starredBy) &&
    currentUserId &&
    message.starredBy.some((id) => id.toString() === currentUserId.toString());

  // Aggregate reactions by emoji character
  const groupedReactions = useMemo(() => {
    if (!Array.isArray(message.reactions) || message.reactions.length === 0) {
      return [];
    }
    const map = new Map();
    message.reactions.forEach((item) => {
      const emoji = item.emoji;
      if (!emoji) return;
      const entry = map.get(emoji) || { emoji, count: 0, hasReacted: false };
      entry.count += item.count || 1;
      const reactorId = item.userId || item.user?._id || item.user?.id;
      if (reactorId && reactorId.toString() === currentUserId?.toString()) {
        entry.hasReacted = true;
      }
      if (
        Array.isArray(item.users) &&
        item.users.some((u) => (u.id || u._id || u).toString() === currentUserId?.toString())
      ) {
        entry.hasReacted = true;
      }
      map.set(emoji, entry);
    });
    return Array.from(map.values());
  }, [message.reactions, currentUserId]);

  const { settings } = useSettings();
  const { chats } = useChats();
  const senderId = message?.senderId;
  const targetId = message?.targetId;

  const activeDirectPeerId = useMemo(() => {
    if (isGroupChat) return null;
    if (!isOwn && senderId) return senderId;
    const match = chats.find((c) => getChatId(c) === targetId);
    return match?.participantId || null;
  }, [isGroupChat, isOwn, senderId, targetId, chats]);
  const { text: displayContent, isEncrypted: isMsgEncrypted } = useDecryptedText(
    message,
    currentUserId,
    activeDirectPeerId,
    "Encrypted message",
    { isGroupChat, groupId: isGroupChat ? message?.targetId : null }
  );
  const {
    resolvedUrl: resolvedMediaUrl,
    error: mediaDecryptError,
    isDecrypting: isMediaDecrypting,
  } = useDecryptedMediaUrl({
    url: message.mediaUrl,
    iv: message.mediaIv,
    mimeType: message.originalMimeType || message.mediaDetails?.mimeType,
    isEncrypted: isMsgEncrypted,
    currentUserId,
    peerUserId: activeDirectPeerId,
    isGroupChat,
    groupId: isGroupChat ? message?.targetId : null,
    keyVersion: message.senderKeyId || 1,
  });
  const effectiveMediaUrl =
    isMsgEncrypted && message.mediaIv ? resolvedMediaUrl : message.mediaUrl;
  const safeMediaUrl = /^(https?:|blob:)/i.test(effectiveMediaUrl || "")
    ? effectiveMediaUrl
    : "";
  const timeFormat = settings?.appearance?.timeFormat || "12hr";
  const fontSize = settings?.chat?.fontSize || "medium";

  const timeLabel = message.createdAt
    ? formatMessageTime(message.createdAt, timeFormat === "24hr")
    : "";

  const fontSizeClass =
    fontSize === "small"
      ? "text-xs"
      : fontSize === "large"
      ? "text-[15px]"
      : "text-[13px]";

  return (
    <div
      id={`msg-${messageId}`}
      className={cn(
        "group relative flex items-end gap-2 px-4",
        isOwn ? "justify-end" : "justify-start",
        isFirstInCluster ? "mt-2.5" : "mt-0.5"
      )}
    >
      {/* Left Avatar Slot (Group incoming chats only) */}
      {!isOwn && isGroupChat && (
        <div className="w-7 shrink-0">
          {isLastInCluster && (
            <Avatar size="xs" src={senderAvatar} name={senderName} />
          )}
        </div>
      )}

      {/* Hover Actions (Left side for outgoing messages) */}
      {isOwn && deliveryState !== "sending" && deliveryState !== "failed" && (
        <MessageActions
          message={message}
          isOwn={isOwn}
          currentUserId={currentUserId}
          onReply={onReply}
          onEdit={onEdit}
          onDelete={onDelete}
          onReact={onReact}
          onPin={onPin}
          onStar={onStar}
        />
      )}

      {/* Bubble Container */}
      <div
        className={cn(
          "relative min-w-0 max-w-[82%] sm:max-w-[70%] 2xl:max-w-[60%] rounded-2xl px-3.5 py-2 shadow-2xs transition-colors",
          isOwn
            ? "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
            : "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)]",
          isOwn && isLastInCluster && "rounded-br-xs",
          !isOwn && isLastInCluster && "rounded-bl-xs",
          deliveryState === "failed" && "border-rose-500/60 opacity-90"
        )}
      >
        {/* Group Sender Header */}
        {!isOwn && isGroupChat && isFirstInCluster && (
          <p className="text-[11px] font-bold text-[var(--brand-primary)] mb-1 truncate">
            {senderName}
          </p>
        )}

        {/* Quoted Reply Block */}
        {repliedMessage && !message.deletedForEveryone && (
          <div
            className={cn(
              "mb-1.5 px-2.5 py-1.5 rounded-lg border-l-2 text-[11px] truncate",
              isOwn
                ? "bg-black/15 border-white/70 text-white/90"
                : "bg-[var(--bg-subtle)] border-[var(--brand-primary)] text-[var(--text-secondary)]"
            )}
          >
            <p className="font-semibold truncate">
              {repliedMessage.sender?.name || "Original message"}
            </p>
            <p className="truncate opacity-85">
              {repliedMessage.deletedForEveryone
                ? "This message was deleted"
                : repliedMessage.content || `Sent a ${repliedMessage.type}`}
            </p>
          </div>
        )}

        {/* Body Content */}
        {message.deletedForEveryone ? (
          <div className="flex items-center gap-1.5 text-xs italic opacity-75 py-0.5">
            <Ban className="w-3.5 h-3.5 shrink-0" />
            <span>This message was deleted</span>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Image Attachment */}
            {message.type === "image" && message.mediaUrl && (
              mediaDecryptError ? (
                <div className="flex items-center gap-1.5 text-xs italic opacity-80 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("chat.e2ee.mediaUnavailable")}</span>
                </div>
              ) : isMediaDecrypting ? (
                <div className="flex items-center gap-1.5 text-xs opacity-75 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                  <span>{t("chat.e2ee.decryptingImage")}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenMedia?.(effectiveMediaUrl, "image")}
                  className="block overflow-hidden rounded-xl border border-black/10 focus:outline-none"
                >
                  <img
                    src={safeMediaUrl}
                    alt="Shared media"
                    loading="lazy"
                    className="max-h-64 w-auto object-cover hover:scale-[1.01] transition-transform"
                  />
                </button>
              )
            )}

            {/* Multiple Attachments Gallery */}
            {Array.isArray(message.attachments) &&
              message.attachments.length > 0 &&
              message.type !== "image" && (
                <div className="space-y-1.5">
                  {message.attachments.map((att, idx) =>
                    att.resourceType === "image" || att.mimeType?.startsWith("image/") ? (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onOpenMedia?.(att.url, "image")}
                        className="block overflow-hidden rounded-xl"
                      >
                        <img
                          src={/^(https?:|blob:)/i.test(att.url || "") ? att.url : ""}
                          alt={att.fileName || "Attachment"}
                          loading="lazy"
                          className="max-h-60 w-auto object-cover"
                        />
                      </button>
                    ) : (
                      <a
                        key={idx}
                        href={/^(https?:|blob:)/i.test(att.url || "") ? att.url : "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "flex items-center gap-2.5 p-2 rounded-xl border text-xs transition-colors",
                          isOwn
                            ? "bg-black/15 border-white/15 hover:bg-black/20"
                            : "bg-[var(--bg-subtle)] border-[var(--border-default)] hover:bg-[var(--bg-subtle)]/80"
                        )}
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">
                            {att.fileName || "Document"}
                          </p>
                          {att.size && (
                            <p className="text-[10px] opacity-75">
                              {formatFileSize(att.size)}
                            </p>
                          )}
                        </div>
                        <Download className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      </a>
                    )
                  )}
                </div>
              )}

            {/* Video Attachment */}
            {message.type === "video" && message.mediaUrl && (
              mediaDecryptError ? (
                <div className="flex items-center gap-1.5 text-xs italic opacity-80 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("chat.e2ee.mediaUnavailable")}</span>
                </div>
              ) : isMediaDecrypting ? (
                <div className="flex items-center gap-1.5 text-xs opacity-75 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                  <span>{t("chat.e2ee.decryptingVideo")}</span>
                </div>
              ) : (
                <video
                  src={safeMediaUrl}
                  controls
                  preload="metadata"
                  className="max-h-64 rounded-xl bg-black"
                />
              )
            )}

            {/* Voice / Audio Attachment */}
            {(message.type === "voice" || message.type === "audio") &&
              message.mediaUrl &&
              (mediaDecryptError ? (
                <div className="flex items-center gap-1.5 text-xs italic opacity-80 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("chat.e2ee.audioUnavailable")}</span>
                </div>
              ) : isMediaDecrypting ? (
                <div className="flex items-center gap-1.5 text-xs opacity-75 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                  <span>{t("chat.e2ee.decryptingAudio")}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 max-w-[260px]">
                  <img
                    src={voiceWaveformSvg}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-8 shrink-0 opacity-80"
                  />
                  <audio
                    src={safeMediaUrl}
                    controls
                    preload="metadata"
                    className="h-9 w-full max-w-[220px]"
                  />
                </div>
              ))}

            {/* Single Document Attachment */}
            {(message.type === "document" || message.type === "file") &&
              message.mediaUrl &&
              (!message.attachments || message.attachments.length === 0) &&
              (mediaDecryptError ? (
                <div className="flex items-center gap-1.5 text-xs italic opacity-80 py-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("chat.e2ee.fileUnavailable")}</span>
                </div>
              ) : (
                <a
                  href={/^(https?:|blob:)/i.test(effectiveMediaUrl || "") ? effectiveMediaUrl : "#"}
                  download={message.originalFileName || message.mediaDetails?.fileName || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "flex items-center gap-2.5 p-2.5 rounded-xl border text-xs",
                    isOwn
                      ? "bg-black/15 border-white/15"
                      : "bg-[var(--bg-subtle)] border-[var(--border-default)]"
                  )}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="truncate flex-1">
                    {message.originalFileName || message.mediaDetails?.fileName || "Download File"}
                  </span>
                  <Download className="w-3.5 h-3.5 shrink-0" />
                </a>
              ))}

            {/* Text Content */}
            {message.content && (
              <p
                className={cn(
                  fontSizeClass,
                  "leading-relaxed whitespace-pre-wrap break-words"
                )}
              >
                {displayContent}
              </p>
            )}
          </div>
        )}

        {/* Footer Metadata Row (Badges + Edited + Time + Ticks) */}
        <div
          className={cn(
            "flex items-center justify-end gap-1 mt-1 text-[10px] select-none",
            isOwn ? "opacity-85" : "text-[var(--text-muted)]"
          )}
        >
          {isMsgEncrypted && (
            <Lock className="w-2.5 h-2.5 opacity-80" title="End-to-end encrypted" />
          )}
          {message.isDisappearing && (
            <Clock className="w-2.5 h-2.5 opacity-80" title="Disappearing message" />
          )}
          {message.pinned && (
            <Pin className="w-2.5 h-2.5 rotate-45 opacity-85" title="Pinned" />
          )}
          {isStarred && (
            <Star className="w-2.5 h-2.5 fill-current opacity-85" title="Starred" />
          )}
          {message.isEdited && !message.deletedForEveryone && (
            <span className="italic">edited</span>
          )}
          <span>{timeLabel}</span>
          {isOwn && <SeenStatus status={deliveryState} />}
        </div>

        {/* Reaction Pills */}
        {groupedReactions.length > 0 && !message.deletedForEveryone && (
          <div
            className={cn(
              "flex flex-wrap gap-1 mt-1.5",
              isOwn ? "justify-end" : "justify-start"
            )}
          >
            {groupedReactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() =>
                  onReact?.({
                    messageId,
                    emoji: r.emoji,
                    hasReacted: r.hasReacted,
                  })
                }
                className={cn(
                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] border transition-colors",
                  r.hasReacted
                    ? "bg-[var(--brand-primary)]/15 border-[var(--brand-primary)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-secondary)]"
                )}
              >
                <span>{r.emoji}</span>
                {r.count > 1 && <span className="text-[10px] font-semibold">{r.count}</span>}
              </button>
            ))}
          </div>
        )}

        {/* Failed Retry Button */}
        {isOwn && deliveryState === "failed" && onRetry && (
          <button
            type="button"
            onClick={() => onRetry(message)}
            className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-semibold hover:bg-rose-600 transition-colors"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            Retry Send
          </button>
        )}
      </div>

      {/* Hover Actions (Right side for incoming messages) */}
      {!isOwn && (
        <MessageActions
          message={message}
          isOwn={isOwn}
          currentUserId={currentUserId}
          onReply={onReply}
          onEdit={onEdit}
          onDelete={onDelete}
          onReact={onReact}
          onPin={onPin}
          onStar={onStar}
        />
      )}
    </div>
  );
}

export default MessageBubble;