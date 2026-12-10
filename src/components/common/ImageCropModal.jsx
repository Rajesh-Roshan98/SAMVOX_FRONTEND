/**
 * Enterprise Interactive Image Crop & Reposition Modal
 * Zero-dependency HTML5 Canvas + Pointer Events cropper supporting:
 * - Circle (1:1 avatar) & wide banner (4:1 cover) aspect stencils
 * - Smooth drag-to-pan (mouse & touch) and zoom slider (1x - 3x)
 * - Automatic client-side downscaling and compressed File export
 */

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Check } from "lucide-react";

export function ImageCropModal({
  isOpen,
  file,
  aspect = 1, // 1 for Avatar (1:1), 4 for Cover Banner (4:1)
  cropShape = "round", // "round" | "rect"
  outputWidth = 512,
  outputHeight = 512,
  title = "Adjust Image",
  onCancel,
  onConfirm,
}) {
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0 });
  const imgRef = useRef(null);

  // Responsive stencil dimensions inside the full-bleed stage
  const stencilWidth = cropShape === "round" ? 232 : 400;
  const stencilHeight = Math.round(stencilWidth / aspect);

  // Derive object URL synchronously and revoke on cleanup
  const imageSrc = useMemo(() => {
    if (!isOpen || !file) return "";
    return URL.createObjectURL(file);
  }, [isOpen, file]);

  useEffect(() => {
    if (!imageSrc) return;
    return () => URL.revokeObjectURL(imageSrc);
  }, [imageSrc]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isProcessing) onCancel?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isProcessing, onCancel]);

  // Compute minimum scale so the image always covers the entire stencil
  const getBaseScale = useCallback(() => {
    if (!naturalSize.width || !naturalSize.height) return 1;
    return Math.max(
      stencilWidth / naturalSize.width,
      stencilHeight / naturalSize.height
    );
  }, [naturalSize, stencilWidth, stencilHeight]);

  // Clamp pan offset so empty background never shows inside the crop frame
  const clampOffset = useCallback(
    (nextX, nextY, nextZoom) => {
      const totalScale = getBaseScale() * nextZoom;
      const renderedW = naturalSize.width * totalScale;
      const renderedH = naturalSize.height * totalScale;

      const maxPanX = Math.max(0, (renderedW - stencilWidth) / 2);
      const maxPanY = Math.max(0, (renderedH - stencilHeight) / 2);

      return {
        x: Math.min(maxPanX, Math.max(-maxPanX, nextX)),
        y: Math.min(maxPanY, Math.max(-maxPanY, nextY)),
      };
    },
    [getBaseScale, naturalSize, stencilWidth, stencilHeight]
  );

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setNaturalSize({ width: naturalWidth, height: naturalHeight });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleZoomChange = (newZoom) => {
    const clampedZoom = Math.min(3, Math.max(1, Number(newZoom)));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const rawX = e.clientX - dragStartRef.current.x;
    const rawY = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(rawX, rawY, zoom));
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  const handleExportCroppedFile = async () => {
    if (!imgRef.current || !naturalSize.width || isProcessing) return;
    setIsProcessing(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");

      const totalScale = getBaseScale() * zoom;
      const renderedW = naturalSize.width * totalScale;
      const renderedH = naturalSize.height * totalScale;

      // Top-left of the image relative to the stencil's top-left corner
      const imgLeftInStencil = (stencilWidth - renderedW) / 2 + offset.x;
      const imgTopInStencil = (stencilHeight - renderedH) / 2 + offset.y;

      // Map stencil coordinates back into source image natural pixels
      const sourceX = Math.max(0, -imgLeftInStencil / totalScale);
      const sourceY = Math.max(0, -imgTopInStencil / totalScale);
      const sourceW = Math.min(naturalSize.width - sourceX, stencilWidth / totalScale);
      const sourceH = Math.min(naturalSize.height - sourceY, stencilHeight / totalScale);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        imgRef.current,
        sourceX,
        sourceY,
        sourceW,
        sourceH,
        0,
        0,
        outputWidth,
        outputHeight
      );

      const outputMime = file?.type === "image/png" ? "image/png" : "image/jpeg";
      const ext = outputMime === "image/png" ? "png" : "jpg";
      const baseName = (file?.name || "upload").replace(/\.[^/.]+$/, "");

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, outputMime, 0.9)
      );

      if (!blob) throw new Error("Failed to generate cropped image.");

      const croppedFile = new File([blob], `${baseName}_cropped.${ext}`, {
        type: outputMime,
        lastModified: Date.now(),
      });

      await onConfirm?.(croppedFile);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !file) return null;

  const baseScale = getBaseScale();
  const displayWidth = naturalSize.width * baseScale * zoom;
  const displayHeight = naturalSize.height * baseScale * zoom;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-default)]">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full-Stage Interactive Crop Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`relative w-full h-72 sm:h-80 overflow-hidden bg-slate-900 select-none touch-none flex items-center justify-center ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {/* Full Image Layer (centered behind stencil) */}
          {imageSrc && (
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              onLoad={handleImageLoad}
              draggable={false}
              style={{
                width: `${displayWidth}px`,
                height: `${displayHeight}px`,
                maxWidth: "none",
                transform: `translate(${offset.x}px, ${offset.y}px)`,
              }}
              className="absolute pointer-events-none select-none"
            />
          )}

          {/* Translucent Outer Dimming Mask + Bright Stencil Frame */}
          <div
            style={{ width: `${stencilWidth}px`, height: `${stencilHeight}px` }}
            className={`pointer-events-none relative shrink-0 z-10 border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.62)] ${
              cropShape === "round" ? "rounded-full" : "rounded-xl"
            }`}
          >
            {/* Subtle Rule-of-Thirds Alignment Grid */}
            <div className="w-full h-full grid grid-cols-3 grid-rows-3 opacity-35">
              <div className="border-r border-b border-white/60" />
              <div className="border-r border-b border-white/60" />
              <div className="border-b border-white/60" />
              <div className="border-r border-b border-white/60" />
              <div className="border-r border-b border-white/60" />
              <div className="border-b border-white/60" />
              <div className="border-r border-white/60" />
              <div className="border-r border-white/60" />
              <div />
            </div>
          </div>

          {/* Floating Helper Pill */}
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-medium bg-black/55 text-white/90 backdrop-blur-xs">
            Drag to reposition
          </span>
        </div>

        {/* Theme-Matched Zoom & Reset Bar */}
        <div className="px-5 py-3 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.15)}
            aria-label="Zoom out"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => handleZoomChange(e.target.value)}
            aria-label="Zoom level"
            className="flex-1 accent-[var(--brand-primary)] cursor-pointer"
          />

          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.15)}
            aria-label="Zoom in"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <span className="text-[11px] font-mono text-[var(--text-muted)] w-10 text-right">
            {zoom.toFixed(1)}x
          </span>

          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            title="Reset zoom and position"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-surface)]">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleExportCroppedFile}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-[var(--brand-primary)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Check className="w-3.5 h-3.5" />
            {isProcessing ? "Applying..." : "Apply & Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImageCropModal;