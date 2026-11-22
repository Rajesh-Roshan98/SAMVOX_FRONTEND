/**
 * Staged Attachment & Voice Note Preview Strip
 * Displays selected files or recorded audio above MessageInput before dispatch.
 */

import { useMemo, useEffect } from "react";
import { X, FileText, Film, Music, Mic } from "lucide-react";
import { formatFileSize } from "@/utils/fileHelpers";

function SingleFileItem({ file, onRemove }) {
  const isImage = file.type?.startsWith("image/");
  const isVideo = file.type?.startsWith("video/");
  const isAudio = file.type?.startsWith("audio/");

  const previewUrl = useMemo(() => {
    if (isImage || isVideo) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file, isImage, isVideo]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="relative group flex items-center gap-2.5 p-2 pr-7 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shrink-0 max-w-[210px]">
      {isImage && previewUrl ? (
        <img
          src={previewUrl}
          alt={file.name}
          className="w-11 h-11 rounded-lg object-cover shrink-0 border border-[var(--border-subtle)]"
        />
      ) : (
        <div className="w-11 h-11 rounded-lg bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
          {isVideo ? (
            <Film className="w-5 h-5" />
          ) : isAudio ? (
            <Music className="w-5 h-5" />
          ) : (
            <FileText className="w-5 h-5" />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[var(--text-primary)] truncate">
          {file.name}
        </p>
        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
          {formatFileSize(file.size || 0)}
        </p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

export function FilePreview({
  files = [],
  onRemoveFile,
  voiceNote = null,
  onRemoveVoiceNote,
}) {
  if ((!files || files.length === 0) && !voiceNote) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 overflow-x-auto">
      {voiceNote && (
        <div className="relative flex items-center gap-2.5 px-3 py-2 pr-8 rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)] text-white flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Voice Note
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">
              {voiceNote.duration ? `${voiceNote.duration}s recorded` : "Ready to send"}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemoveVoiceNote}
            aria-label="Discard voice note"
            className="absolute top-1.5 right-1.5 p-1 rounded-full text-[var(--text-muted)] hover:text-rose-500 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {files.map((file, index) => (
        <SingleFileItem
          key={`${file.name}-${file.size}-${index}`}
          file={file}
          onRemove={() => onRemoveFile?.(index)}
        />
      ))}
    </div>
  );
}

export default FilePreview;