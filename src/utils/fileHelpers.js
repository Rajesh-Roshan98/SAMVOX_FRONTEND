/**
 * File Validation, MIME Classification & Human-Readable Size Utilities
 * Validates attachments, avatars, group icons, and voice notes before network upload.
 */

import { APP_CONSTANTS } from "@/constants/appConstants";

const DEFAULT_MAX_SIZE_MB = APP_CONSTANTS?.MAX_FILE_SIZE_MB || 25;

/**
 * Validates a File object against allowed MIME types, extensions, and max byte size.
 * @param {File} file
 * @param {{
 *   allowedTypes?: string[],
 *   allowedExtensions?: string[],
 *   maxSizeMB?: number
 * }} [options]
 * @returns {{ valid: boolean, error: string|null }}
 */
export function validateFile(file, options = {}) {
  if (!file || !(file instanceof File)) {
    return { valid: false, error: "Please select a valid file." };
  }

  if (file.size === 0) {
    return { valid: false, error: "The selected file is empty." };
  }

  const maxSizeMB = options.maxSizeMB || DEFAULT_MAX_SIZE_MB;
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds the ${maxSizeMB} MB limit (${formatFileSize(file.size)}).`,
    };
  }

  if (Array.isArray(options.allowedTypes) && options.allowedTypes.length > 0) {
    const matchesMime = options.allowedTypes.some((allowed) => {
      if (allowed.endsWith("/*")) {
        const prefix = allowed.slice(0, -1);
        return file.type.startsWith(prefix);
      }
      return file.type === allowed;
    });

    if (!matchesMime) {
      return {
        valid: false,
        error: `Unsupported file format (${file.type || "unknown"}).`,
      };
    }
  }

  if (
    Array.isArray(options.allowedExtensions) &&
    options.allowedExtensions.length > 0
  ) {
    const ext = getFileExtension(file.name);
    const normalizedAllowed = options.allowedExtensions.map((e) =>
      e.replace(/^\./, "").toLowerCase()
    );
    if (!normalizedAllowed.includes(ext)) {
      return {
        valid: false,
        error: `Allowed file types: ${normalizedAllowed.join(", ").toUpperCase()}.`,
      };
    }
  }

  return { valid: true, error: null };
}

/**
 * Formats byte counts into human-readable strings (e.g., "2.4 MB").
 * @param {number} bytes
 * @param {number} [decimals=1]
 * @returns {string}
 */
export function formatFileSize(bytes, decimals = 1) {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(k)),
    sizes.length - 1
  );
  const value = bytes / Math.pow(k, i);
  return `${i === 0 ? value : value.toFixed(decimals)} ${sizes[i]}`;
}

/**
 * Extracts lowercase file extension without the leading dot.
 * @param {string} filename
 * @returns {string}
 */
export function getFileExtension(filename = "") {
  const parts = String(filename).split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

/**
 * Classifies a File or MIME string into canonical SAMVOX attachment categories.
 * @param {File|string} fileOrMime
 * @returns {"image"|"video"|"audio"|"document"}
 */
export function getAttachmentCategory(fileOrMime) {
  const mime =
    typeof fileOrMime === "string"
      ? fileOrMime.toLowerCase()
      : (fileOrMime?.type || "").toLowerCase();

  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "document";
}