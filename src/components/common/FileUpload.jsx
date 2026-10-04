import { useRef, useState } from "react";
import { UploadCloud, File, AlertCircle, X } from "lucide-react";
import { formatFileSize, validateFileType, validateFileSize } from "@/utils/fileHelpers";
import { APP_LIMITS } from "@/constants/appConstants";

/**
 * @param {Object} props
 * @param {(files: File[]) => void} props.onFilesSelected
 * @param {string} [props.accept='*']
 * @param {number} [props.maxSize]
 * @param {number} [props.maxFiles=5]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.className='']
 */
export function FileUpload({
  onFilesSelected,
  accept = "*",
  maxSize = APP_LIMITS?.MAX_FILE_SIZE_BYTES || 25 * 1024 * 1024,
  maxFiles = 5,
  disabled = false,
  className = "",
}) {
  const inputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [stagedFiles, setStagedFiles] = useState([]);

  const processFiles = (fileList) => {
    setErrorMessage("");
    const incomingFiles = Array.from(fileList || []);
    if (!incomingFiles.length) return;

    if (stagedFiles.length + incomingFiles.length > maxFiles) {
      setErrorMessage(`You cannot attach more than ${maxFiles} files at once.`);
      return;
    }

    const validFiles = [];
    for (const file of incomingFiles) {
      if (!validateFileSize(file.size, maxSize)) {
        setErrorMessage(
          `"${file.name}" exceeds the allowed upload limit of ${formatFileSize(maxSize)}.`
        );
        return;
      }
      if (accept !== "*" && !validateFileType(file, accept)) {
        setErrorMessage(`"${file.name}" has an unsupported format.`);
        return;
      }
      validFiles.push(file);
    }

    const combined = [...stagedFiles, ...validFiles];
    setStagedFiles(combined);
    onFilesSelected(combined);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;
    if (e.dataTransfer?.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (index) => {
    const updated = stagedFiles.filter((_, i) => i !== index);
    setStagedFiles(updated);
    onFilesSelected(updated);
  };

  return (
    <div className={`w-full flex flex-col gap-2.5 ${className}`}>
      {/* Drop Zone Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all select-none cursor-pointer ${
          isDragOver
            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/5"
            : "border-[var(--border-default)] hover:border-[var(--brand-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)]"
        } ${disabled ? "opacity-50 pointer-events-none cursor-not-allowed" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={maxFiles > 1}
          accept={accept}
          disabled={disabled}
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = "";
          }}
          className="hidden"
        />

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--brand-primary)] mb-2 shadow-xs border border-[var(--border-subtle)]">
          <UploadCloud className="h-5 w-5" />
        </div>

        <span className="text-xs font-semibold text-[var(--text-primary)]">
          Click to upload <span className="font-normal text-[var(--text-muted)]">or drag and drop</span>
        </span>

        <span className="text-[11px] text-[var(--text-muted)] mt-1">
          Max {maxFiles} files &bull; Up to {formatFileSize(maxSize)}
        </span>
      </div>

      {/* Validation Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 p-2 rounded-lg bg-[var(--destructive)]/10 text-[var(--destructive)] text-xs font-medium"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Staged File List */}
      {stagedFiles.length > 0 && (
        <ul className="flex flex-col gap-1.5" aria-label="Attached files">
          {stagedFiles.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <File className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                <span className="truncate max-w-[200px] font-medium">{file.name}</span>
                <span className="text-[10px] text-[var(--text-muted)] shrink-0 font-mono">
                  ({formatFileSize(file.size)})
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Remove file ${file.name}`}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--destructive)] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileUpload;