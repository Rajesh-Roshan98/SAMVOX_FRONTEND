/**
 * Hover Message Toolbar & Context Menu
 * Provides quick emoji reactions, Reply, Copy, Edit, Pin, Star, and Delete options.
 */

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import {
  Reply,
  Copy,
  Pencil,
  Pin,
  Star,
  Trash2,
  MoreHorizontal,
  SmilePlus,
} from "lucide-react";
import { toast } from "sonner";
import { Dropdown } from "@/components/common/Dropdown";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { EmojiPicker } from "@/components/common/EmojiPicker";
import { getMessageId } from "../utils/messageHelpers";
import { cn } from "@/utils/cn";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export function MessageActions({
  message,
  isOwn,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onPin,
  onStar,
}) {
  const { t } = useTranslation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showFullPicker, setShowFullPicker] = useState(false);
  const [pickerPos, setPickerPos] = useState(null);
  const pickerTriggerRef = useRef(null);
  const portalPickerRef = useRef(null);

  const PICKER_WIDTH = 300;
  const PICKER_HEIGHT = 340;
  const PICKER_GAP = 8;

  const updatePickerPosition = () => {
    const el = pickerTriggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;

    let top;
    if (spaceAbove >= PICKER_HEIGHT + PICKER_GAP + 12) {
      top = rect.top - PICKER_HEIGHT - PICKER_GAP;
    } else if (spaceBelow >= PICKER_HEIGHT + PICKER_GAP + 12) {
      top = rect.bottom + PICKER_GAP;
    } else {
      top = Math.max(12, Math.min(rect.top - PICKER_HEIGHT / 2, window.innerHeight - PICKER_HEIGHT - 12));
    }

    const desiredLeft = isOwn ? rect.right - PICKER_WIDTH : rect.left;
    const left = Math.max(12, Math.min(desiredLeft, window.innerWidth - PICKER_WIDTH - 12));
    setPickerPos({ top, left });
  };

  useEffect(() => {
    if (!showFullPicker) return;

    const handleResize = () => updatePickerPosition();
    const handleScroll = (e) => {
      if (portalPickerRef.current?.contains(e.target)) return;
      setShowFullPicker(false);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showFullPicker, isOwn]);

  if (!message || message.deletedForEveryone) return null;

  const messageId = getMessageId(message);
  const isStarred =
    Array.isArray(message.starredBy) &&
    currentUserId &&
    message.starredBy.some((id) => id.toString() === currentUserId.toString());

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      toast.success(t("chat.message.copied"));
    } catch {
      toast.error(t("chat.toasts.copyFailed"));
    }
  };

  const handleEmojiClick = (emoji) => {
    const existing = (message.reactions || []).find(
      (r) =>
        r.emoji === emoji &&
        (r.userId?.toString() === currentUserId?.toString() ||
          r.users?.some((u) => (u.id || u._id || u).toString() === currentUserId?.toString()))
    );
    onReact?.({
      messageId,
      emoji,
      hasReacted: Boolean(existing),
    });
  };

  const menuItems = [
    ...(message.content
      ? [
          {
            label: "Copy Text",
            icon: <Copy className="w-3.5 h-3.5" />,
            onClick: handleCopy,
          },
        ]
      : []),
    ...(isOwn && message.type === "text"
      ? [
          {
            label: "Edit Message",
            icon: <Pencil className="w-3.5 h-3.5" />,
            onClick: () => onEdit?.(message),
          },
        ]
      : []),
    {
      label: message.pinned ? "Unpin Message" : "Pin Message",
      icon: <Pin className="w-3.5 h-3.5" />,
      onClick: () => onPin?.({ messageId, pinned: !message.pinned }),
    },
    {
      label: isStarred ? "Unstar Message" : "Star Message",
      icon: <Star className="w-3.5 h-3.5" />,
      onClick: () => onStar?.({ messageId, starred: !isStarred }),
    },
    { divider: true },
    {
      label: "Delete Message",
      icon: <Trash2 className="w-3.5 h-3.5" />,
      destructive: true,
      onClick: () => setShowDeleteModal(true),
    },
  ];

  return (
    <>
      <div
        className={cn(
          "relative items-center gap-0.5 px-1.5 py-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-md self-center shrink-0 z-20 max-w-[calc(100vw-2rem)]",
          showFullPicker ? "flex" : "hidden group-hover:flex group-focus-within:flex",
          isOwn ? "order-first" : "order-last"
        )}
      >
        {QUICK_REACTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => handleEmojiClick(emoji)}
            className="w-6 h-6 flex items-center justify-center rounded-full text-xs hover:bg-[var(--bg-subtle)] hover:scale-110 transition-transform"
            title={`React with ${emoji}`}
          >
            {emoji}
          </button>
        ))}

        <button
          ref={pickerTriggerRef}
          type="button"
          onClick={() => {
            if (!showFullPicker) {
              updatePickerPosition();
            }
            setShowFullPicker((prev) => !prev);
          }}
          title={t("chat.message.react")}
          aria-label={t("chat.message.react")}
          aria-expanded={showFullPicker}
          className={cn(
            "w-6 h-6 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors",
            showFullPicker && "text-[var(--brand-primary)] bg-[var(--bg-subtle)]"
          )}
        >
          <SmilePlus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        {showFullPicker &&
          pickerPos &&
          createPortal(
            <div
              ref={portalPickerRef}
              style={{
                position: "fixed",
                top: pickerPos.top,
                left: pickerPos.left,
                zIndex: 70,
              }}
            >
              <EmojiPicker
                align={isOwn ? "right" : "left"}
                width={PICKER_WIDTH}
                height={PICKER_HEIGHT}
                onSelect={(emoji) => {
                  handleEmojiClick(emoji);
                  setShowFullPicker(false);
                }}
                onClose={() => setShowFullPicker(false)}
              />
            </div>,
            document.body
          )}

        <div className="w-px h-3.5 bg-[var(--border-subtle)] mx-0.5" />

        <button
          type="button"
          onClick={() => onReply?.(message)}
          title="Reply"
          aria-label="Reply to message"
          className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <Reply className="w-3.5 h-3.5" />
        </button>

        <Dropdown
          align={isOwn ? "right" : "left"}
          trigger={
            <button
              type="button"
              aria-label="More message actions"
              className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          }
          items={menuItems}
        />
      </div>

      {/* Delete Choice Modal (Delete for Me vs Delete for Everyone) */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Message?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)]">
            Choose how you want to remove this message from the conversation.
          </p>

          <div className="flex flex-col gap-2">
            {isOwn && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="w-full justify-center"
                onClick={() => {
                  setShowDeleteModal(false);
                  onDelete?.({ messageId, deletedForEveryone: true });
                }}
              >
                Delete for Everyone
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-center"
              onClick={() => {
                setShowDeleteModal(false);
                onDelete?.({ messageId, deletedForEveryone: false });
              }}
            >
              Delete for Me
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-center"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default MessageActions;