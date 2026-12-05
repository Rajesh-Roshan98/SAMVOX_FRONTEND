/**
 * Hover Message Toolbar & Context Menu
 * Provides quick emoji reactions, Reply, Copy, Edit, Pin, Star, and Delete options.
 */

import { useState } from "react";
import {
  Reply,
  Copy,
  Pencil,
  Pin,
  Star,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { Dropdown } from "@/components/common/Dropdown";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);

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
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Unable to copy text");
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
          "hidden group-hover:flex group-focus-within:flex items-center gap-0.5 px-1.5 py-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-md absolute -top-9 z-20 max-w-[calc(100vw-2rem)] overflow-x-auto no-scrollbar",
          isOwn ? "right-3" : "left-3"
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
                variant="danger"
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