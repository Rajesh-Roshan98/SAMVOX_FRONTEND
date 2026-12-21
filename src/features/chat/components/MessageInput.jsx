/**
 * Multi-Modal Message Composer Bar
 * Supports text drafts (per chatId), reply/edit banners, EmojiPicker,
 * file attachments, voice-note recording, and Enter-to-send shortcuts.
 */

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Send,
  Paperclip,
  Smile,
  Mic,
  Square,
  X,
  Reply,
  Pencil,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { EmojiPicker } from "@/components/common/EmojiPicker";
import { Tooltip } from "@/components/common/Tooltip";
import { FilePreview } from "./FilePreview";
import { AttachmentMenu } from "./AttachmentMenu";
import { ATTACHMENT_CATEGORIES } from "../utils/attachmentCategories";
import { chatStore } from "../store/chatStore";
import { useTyping } from "../hooks/useTyping";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { validateFile } from "@/utils/fileHelpers";
import { APP_CONSTANTS } from "@/constants/appConstants";
import { cn } from "@/utils/cn";

export function MessageInput({
  targetId,
  disabled = false,
  replyingTo = null,
  onCancelReply,
  editingMessage = null,
  onCancelEdit,
  onSaveEdit,
  onSendMessage,
  isSending = false,
}) {
  const { t } = useTranslation();
  const mediaInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const attachButtonRef = useRef(null);
  const textareaRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordingChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);

  const draftText = chatStore((state) => state.drafts[targetId] || "");
  const setDraft = chatStore((state) => state.setDraft);
  const clearDraft = chatStore((state) => state.clearDraft);

  const [prevEditingMessage, setPrevEditingMessage] = useState(editingMessage);
  const [editText, setEditText] = useState(editingMessage?.content || "");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [voiceNote, setVoiceNote] = useState(null); // { blob, duration }
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  if (prevEditingMessage !== editingMessage) {
    setPrevEditingMessage(editingMessage);
    setEditText(editingMessage?.content || "");
  }

  const { settings } = useSettings();
  const enterToSend = Boolean(settings?.chat?.enterToSend);
  const typingIndicatorsEnabled = settings?.chat?.typingIndicators !== false;

  const { notifyTyping, stopTyping } = useTyping(targetId);

  // Focus textarea when entering edit or reply mode
  useEffect(() => {
    if (editingMessage || replyingTo) {
      textareaRef.current?.focus();
    }
  }, [editingMessage, replyingTo]);

  // Cleanup recorder on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const currentText = editingMessage ? editText : draftText;
  const hasPayload =
    currentText.trim().length > 0 ||
    selectedFiles.length > 0 ||
    Boolean(voiceNote);

  const handleTextChange = (e) => {
    const val = e.target.value;
    if (editingMessage) {
      setEditText(val);
    } else {
      setDraft(targetId, val);
      if (val.trim() && typingIndicatorsEnabled) notifyTyping();
      else stopTyping();
    }
  };

  const handleEmojiSelect = (emoji) => {
    if (editingMessage) {
      setEditText((prev) => prev + emoji);
    } else {
      setDraft(targetId, draftText + emoji);
      if (typingIndicatorsEnabled) notifyTyping();
    }
    textareaRef.current?.focus();
  };

  const handleSelectAttachmentCategory = (categoryKey) => {
    if (categoryKey === "media") mediaInputRef.current?.click();
    else if (categoryKey === "document") documentInputRef.current?.click();
    else if (categoryKey === "audio") audioInputRef.current?.click();
  };

  const handleFilesChosen = (e, categoryKey = "media") => {
    const incoming = Array.from(e.target.files || []);
    if (incoming.length === 0) return;

    const category = ATTACHMENT_CATEGORIES[categoryKey] || ATTACHMENT_CATEGORIES.media;
    const maxCount =
      APP_CONSTANTS?.UPLOADS?.MAX_MULTIPLE_FILES_COUNT ||
      APP_CONSTANTS?.MAX_MULTIPLE_FILES_COUNT ||
      10;
    const willBeMultiple = selectedFiles.length + incoming.length > 1;
    const effectiveMaxSizeMB = willBeMultiple
      ? category.maxBulkSizeMB
      : category.maxSizeMB;

    const validBatch = [];

    for (const file of incoming) {
      const check = validateFile(file, {
        allowedTypes: category.allowedTypes,
        allowedExtensions: category.allowedExtensions,
        maxSizeMB: effectiveMaxSizeMB,
      });
      if (!check.valid) {
        toast.error(t("chat.toasts.invalidFileTitle"), { description: check.error });
        continue;
      }
      validBatch.push(file);
    }

    setSelectedFiles((prev) => [...prev, ...validBatch].slice(0, maxCount));
    e.target.value = "";
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordingChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordingChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(recordingChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        setVoiceNote({ blob, duration: recordingSeconds || 1 });
        setIsRecording(false);
        setRecordingSeconds(0);
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      toast.error(t("chat.toasts.micDeniedTitle"), {
        description: t("chat.toasts.micDeniedDesc"),
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (disabled || isSending || !hasPayload) return;

    // 1. Save Edit Mode
    if (editingMessage) {
      const trimmed = editText.trim();
      if (!trimmed) return;
      await onSaveEdit?.(editingMessage, trimmed);
      onCancelEdit?.();
      return;
    }

    // 2. Dispatch New Message
    const payload = {
      content: draftText,
      files: selectedFiles,
      voiceBlob: voiceNote?.blob || null,
      voiceDuration: voiceNote?.duration || 0,
      replyTo: replyingTo,
    };

    clearDraft(targetId);
    setSelectedFiles([]);
    setVoiceNote(null);
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
    stopTyping();
    onCancelReply?.();

    await onSendMessage?.(payload);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && enterToSend) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      if (editingMessage) onCancelEdit?.();
      else if (replyingTo) onCancelReply?.();
    }
  };

  return (
    <div className="relative bg-[var(--bg-surface)] border-t border-[var(--border-default)] shrink-0">
      {/* Reply / Edit Context Banner */}
      {(replyingTo || editingMessage) && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)] text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {editingMessage ? (
              <Pencil className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
            ) : (
              <Reply className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
            )}
            <div className="min-w-0">
              <p className="font-semibold text-[var(--brand-primary)]">
                {editingMessage
                  ? "Editing Message"
                  : `Replying to ${replyingTo.sender?.name || "message"}`}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {(editingMessage || replyingTo).content || "Media attachment"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={editingMessage ? onCancelEdit : onCancelReply}
            aria-label="Cancel"
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Staged Files / Voice Note Preview */}
      {!editingMessage && (
        <FilePreview
          files={selectedFiles}
          onRemoveFile={(idx) =>
            setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
          }
          voiceNote={voiceNote}
          onRemoveVoiceNote={() => setVoiceNote(null)}
        />
      )}

      {/* Popover Emoji Picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-3 mb-2 z-30">
          <EmojiPicker
            align="left"
            onSelect={handleEmojiSelect}
            onClose={() => setShowEmojiPicker(false)}
          />
        </div>
      )}

      {/* Main Composer Row */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 px-3 py-2.5"
      >
        {/* Emoji Toggle */}
        <Tooltip content={t("chat.input.insertEmoji")} placement="top-start">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setShowAttachMenu(false);
              setShowEmojiPicker((prev) => !prev);
            }}
            aria-label={t("chat.input.insertEmoji")}
            className={cn(
              "h-10 w-10 flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0",
              showEmojiPicker && "text-[var(--brand-primary)] bg-[var(--bg-subtle)]"
            )}
          >
            <Smile className="w-5 h-5" />
          </button>
        </Tooltip>

        {/* Attachment Menu Trigger + Category-Filtered File Inputs */}
        {!editingMessage && (
          <div className="relative flex items-center shrink-0">
            <input
              ref={mediaInputRef}
              type="file"
              multiple
              accept={ATTACHMENT_CATEGORIES.media.accept}
              className="hidden"
              onChange={(e) => handleFilesChosen(e, "media")}
            />
            <input
              ref={documentInputRef}
              type="file"
              multiple
              accept={ATTACHMENT_CATEGORIES.document.accept}
              className="hidden"
              onChange={(e) => handleFilesChosen(e, "document")}
            />
            <input
              ref={audioInputRef}
              type="file"
              multiple
              accept={ATTACHMENT_CATEGORIES.audio.accept}
              className="hidden"
              onChange={(e) => handleFilesChosen(e, "audio")}
            />

            {showAttachMenu && (
              <AttachmentMenu
                triggerRef={attachButtonRef}
                onSelectCategory={handleSelectAttachmentCategory}
                onClose={() => setShowAttachMenu(false)}
              />
            )}

            <Tooltip content={t("chat.input.attach")} placement="top-start">
              <button
                ref={attachButtonRef}
                type="button"
                disabled={disabled || isRecording}
                onClick={() => {
                  setShowEmojiPicker(false);
                  setShowAttachMenu((prev) => !prev);
                }}
                aria-label={t("chat.input.attach")}
                aria-haspopup="menu"
                aria-expanded={showAttachMenu}
                className={cn(
                  "h-10 w-10 flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0",
                  showAttachMenu && "text-[var(--brand-primary)] bg-[var(--bg-subtle)]"
                )}
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>
        )}

        {/* Textarea or Live Recording Bar */}
        {isRecording ? (
          <div className="flex-1 h-10 flex items-center justify-between px-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs">
            <span className="flex items-center gap-2 font-medium text-rose-500">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              {t("chat.input.recording")} ({recordingSeconds}s)
            </span>
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            rows={1}
            disabled={disabled}
            value={currentText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={t("chat.input.placeholder")}
            className="flex-1 min-h-10 max-h-32 resize-none rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-[9px] text-xs sm:text-sm leading-5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-primary)] transition-colors"
          />
        )}

        {/* Send / Save Edit / Voice Record Button */}
        {hasPayload ? (
          <Tooltip content={editingMessage ? t("common.save") : t("chat.input.send")} placement="top-end">
            <button
              type="submit"
              disabled={disabled || isSending}
              aria-label={editingMessage ? t("common.save") : t("chat.input.send")}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:opacity-90 disabled:opacity-50 transition-opacity shrink-0 shadow-xs"
            >
              {editingMessage ? (
                <Check className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </Tooltip>
        ) : !editingMessage ? (
          <Tooltip content={isRecording ? "Stop recording" : "Record voice note"} placement="top-end">
            <button
              type="button"
              disabled={disabled}
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              aria-label={isRecording ? "Stop recording" : "Record voice note"}
              className={cn(
                "h-10 w-10 flex items-center justify-center rounded-xl transition-colors shrink-0",
                isRecording
                  ? "bg-rose-500 text-white hover:bg-rose-600"
                  : "text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-subtle)]"
              )}
            >
              {isRecording ? (
                <Square className="w-4 h-4" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          </Tooltip>
        ) : null}
      </form>
    </div>
  );
}

export default MessageInput;