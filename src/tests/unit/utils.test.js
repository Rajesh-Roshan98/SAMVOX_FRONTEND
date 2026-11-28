/**
 * Core Utilities Verification Suite
 * Tests dateUtils.js, fileHelpers.js, scrollHelpers.js, debounce.js, and cn.js.
 */

import { describe, it, expect, vi } from "vitest";
import {
  formatRelativeTime,
  formatSessionActivity,
  formatDate,
  isSameDay,
  formatCooldownTimer,
} from "@/utils/dateUtils";
import {
  validateFile,
  formatFileSize,
  getFileExtension,
  getAttachmentCategory,
} from "@/utils/fileHelpers";
import { isNearBottom } from "@/utils/scrollHelpers";
import { debounce } from "@/utils/debounce";
import { cn } from "@/utils/cn";

describe("dateUtils", () => {
  it("formats relative timestamps and delegates session activity cleanly", () => {
    const now = new Date();
    expect(formatRelativeTime(now)).toBe("just now");
    expect(formatSessionActivity(now)).toBe("Active now");

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    expect(formatRelativeTime(tenMinutesAgo)).toBe("10 minutes ago");
    expect(formatSessionActivity(tenMinutesAgo)).toBe("Active 10 minutes ago");
  });

  it("compares calendar days and formats countdown timers accurately", () => {
    const morning = new Date("2026-11-26T09:15:00Z");
    const evening = new Date("2026-11-26T21:45:00Z");
    const nextDay = new Date("2026-11-27T09:15:00Z");

    expect(isSameDay(morning, evening)).toBe(true);
    expect(isSameDay(morning, nextDay)).toBe(false);
    expect(formatDate(morning)).toContain("2026");
    expect(formatCooldownTimer(125)).toBe("02:05");
    expect(formatCooldownTimer(0)).toBe("00:00");
  });
});

describe("fileHelpers", () => {
  it("validates file MIME types and byte size limits", () => {
    const validPng = new File(["hello"], "avatar.png", { type: "image/png" });
    expect(
      validateFile(validPng, { allowedTypes: ["image/png"], maxSizeMB: 5 })
    ).toEqual({ valid: true, error: null });

    const invalidPdf = new File(["%PDF"], "doc.pdf", {
      type: "application/pdf",
    });
    const mimeCheck = validateFile(invalidPdf, {
      allowedTypes: ["image/png", "image/jpeg"],
    });
    expect(mimeCheck.valid).toBe(false);
    expect(mimeCheck.error).toContain("Unsupported file format");
  });

  it("formats human-readable sizes and extracts attachment categories", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(1024 * 1024 * 2)).toBe("2.0 MB");
    expect(getFileExtension("Project_Report.DOCX")).toBe("docx");
    expect(getAttachmentCategory("video/mp4")).toBe("video");
    expect(getAttachmentCategory("audio/webm")).toBe("audio");
    expect(getAttachmentCategory("application/pdf")).toBe("document");
  });
});

describe("cn, debounce & scrollHelpers", () => {
  it("merges and deduplicates conflicting Tailwind classes", () => {
    expect(cn("px-2 py-1 bg-red-500", "px-4 bg-blue-500")).toBe(
      "py-1 px-4 bg-blue-500"
    );
  });

  it("debounces rapid function invocations", () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    const debouncedFn = debounce(spy, 200);

    debouncedFn("a");
    debouncedFn("ab");
    debouncedFn("abc");
    expect(spy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(200);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("abc");
    vi.useRealTimers();
  });

  it("evaluates scroll proximity to bottom edge", () => {
    expect(
      isNearBottom({ scrollTop: 850, scrollHeight: 1000, clientHeight: 100 }, 100)
    ).toBe(true);
    expect(
      isNearBottom({ scrollTop: 400, scrollHeight: 1000, clientHeight: 100 }, 100)
    ).toBe(false);
  });
});