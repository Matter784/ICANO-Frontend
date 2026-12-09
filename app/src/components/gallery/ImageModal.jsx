import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ChevronUp,
} from "lucide-react";
import ScoreBadge from "./ScoreBadge";
import { getScoreLabel } from "../../utils/helpers";

const SHEET_DRAG_THRESHOLD = 60;
const SWIPE_THRESHOLD = 50; // px horizontal travel before committing a swipe

function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export default function ImageModal({ image, images, onClose, onNavigate }) {
  const [viewUpscaled, setViewUpscaled] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const dragStartY = useRef(null);

  // Horizontal-swipe state (mobile). We track the live offset so we can
  // translate the image during the drag for native-feel feedback, and
  // commit to prev/next on release if the gesture is large enough.
  const swipe = useRef({ active: false, startX: 0, startY: 0, dx: 0 });
  const [swipeOffset, setSwipeOffset] = useState(0);

  useBodyScrollLock(!!image);

  useEffect(() => {
    setViewUpscaled(false);
  }, [image?.image_id]);

  useEffect(() => {
    if (!image) return;
    const idx = images.findIndex((img) => img.image_id === image.image_id);
    const handler = (e) => {
      const target = e.target;
      const tag = target?.tagName;
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable;
      if (isEditable) return;

      if (e.key === "Escape") {
        onClose?.();
        return;
      }
      if (e.key === "ArrowLeft" && idx > 0) {
        e.preventDefault();
        setViewUpscaled(false);
        onNavigate(images[idx - 1]);
        return;
      }
      if (e.key === "ArrowRight" && idx < images.length - 1) {
        e.preventDefault();
        setViewUpscaled(false);
        onNavigate(images[idx + 1]);
        return;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [image, images, onClose, onNavigate]);

  if (!image) return null;

  const currentIdx = images.findIndex((img) => img.image_id === image.image_id);
  const activeUrl =
    image.upscaled && viewUpscaled ? image.upscaledUrl : image.url;
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < images.length - 1;

  const scoreDetails = [
    { label: "Sharpness", key: "sharpness_score" },
    { label: "Brightness", key: "brightness_score" },
    { label: "Contrast", key: "contrast_iqr_score" },
    { label: "Midtones", key: "contrast_mid_score" },
    { label: "Composition", key: "composition_score" },
    { label: "Noise", key: "noise_score" },
  ];

  const handlePrev = () => {
    setViewUpscaled(false);
    onNavigate(images[currentIdx - 1]);
  };
  const handleNext = () => {
    setViewUpscaled(false);
    onNavigate(images[currentIdx + 1]);
  };

  const onTouchStart = (e) => {
    dragStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e) => {
    if (dragStartY.current == null) return;
    const delta = e.changedTouches[0].clientY - dragStartY.current;
    if (delta > SHEET_DRAG_THRESHOLD) {
      setSheetExpanded(false); // dragged down
    } else if (delta < -SHEET_DRAG_THRESHOLD) {
      setSheetExpanded(true); // dragged up
    }
    dragStartY.current = null;
  };

  // Horizontal-swipe handlers (mobile). We treat the gesture as horizontal
  // only when horizontal travel clearly dominates vertical travel, so that
  // the vertical sheet drag and the horizontal image navigation never fight
  // each other on the same touch.
  const onImageTouchStart = (e) => {
    const t = e.touches[0];
    swipe.current = {
      active: true,
      startX: t.clientX,
      startY: t.clientY,
      dx: 0,
    };
  };
  const onImageTouchMove = (e) => {
    if (!swipe.current.active) return;
    const t = e.touches[0];
    const dx = t.clientX - swipe.current.startX;
    const dy = t.clientY - swipe.current.startY;
    // Lock the gesture to whichever axis dominates after a small movement.
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      if (Math.abs(dy) > Math.abs(dx)) {
        // User is clearly swiping vertically — hand off to the sheet.
        swipe.current.active = false;
        setSwipeOffset(0);
        return;
      }
    }
    swipe.current.dx = dx;
    setSwipeOffset(dx);
    // We don't call e.preventDefault() because React's touchmove listener is
    // passive by default and would warn. Page scroll is already blocked by
    // useBodyScrollLock, so there's nothing meaningful to prevent.
  };
  const onImageTouchEnd = () => {
    if (!swipe.current.active) return;
    const dx = swipe.current.dx;
    swipe.current.active = false;
    setSwipeOffset(0); // snap back; the new image replaces this one
    if (dx <= -SWIPE_THRESHOLD && currentIdx < images.length - 1) {
      setViewUpscaled(false);
      onNavigate(images[currentIdx + 1]);
    } else if (dx >= SWIPE_THRESHOLD && currentIdx > 0) {
      setViewUpscaled(false);
      onNavigate(images[currentIdx - 1]);
    }
  };

  const scoreBreakdown = (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-surface-500">
        Score Breakdown
      </h4>
      {scoreDetails.map(({ label, key }) => {
        let val = image[key];
        if (key === "noise_score") val = 1 - val;
        if (val == null) return null;
        return (
          <div key={key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-surface-600">{label}</span>
              <span className="font-medium text-surface-800">
                {Math.round(val * 100)}% — {getScoreLabel(val)}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface-100">
              <div
                className="h-full rounded-full bg-brand-500 transition-all"
                style={{ width: `${val * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );

  const DetailsContent = (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-surface-900">
          Photo #{image.image_id}
        </h3>
        <a
          href={activeUrl}
          download
          className="rounded-lg p-2 text-surface-500 hover:bg-surface-100"
          aria-label="Download photo"
        >
          <Download className="h-5 w-5" />
        </a>
      </div>

      {image.upscaled && (
        <div className="relative mb-5 flex items-center rounded-lg bg-surface-100 p-1">
          <div
            className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-md bg-white shadow-sm transition-transform duration-500 ease-in-out"
            style={{
              transform: viewUpscaled
                ? "translateX(calc(100% + 4px))"
                : "translateX(0)",
            }}
          />
          <button
            onClick={() => setViewUpscaled(false)}
            className={`relative z-10 flex-1 rounded-md py-1.5 text-sm font-medium transition-colors duration-500 ${
              !viewUpscaled ? "text-surface-900" : "text-surface-500"
            }`}
          >
            Raw
          </button>
          <button
            onClick={() => setViewUpscaled(true)}
            className={`relative z-10 flex-1 rounded-md py-1.5 text-sm font-medium transition-colors duration-500 ${
              viewUpscaled ? "text-surface-900" : "text-surface-500"
            }`}
          >
            Upscaled
          </button>
        </div>
      )}

      <div className="mb-6 flex justify-center">
        <ScoreBadge score={image.score} size="md" />
      </div>

      {scoreBreakdown}

      <div className="mt-6 text-center text-xs text-surface-400">
        {currentIdx + 1} of {images.length}
      </div>
    </>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm lg:flex-row"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${image.image_id}`}
      onClick={(e) => {
        // Tap on the dim backdrop (not on children) closes the modal.
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {/* Top bar — close + position */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3 lg:p-4">
        <button
          onClick={onClose}
          aria-label="Close"
          className="pointer-events-auto rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>
        <div className="pointer-events-auto rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          {currentIdx + 1} / {images.length}
        </div>
      </div>

      <div
        className="relative flex flex-1 items-center justify-center min-h-0 select-none touch-pan-y px-2 pt-14 pb-2 lg:px-20 lg:py-8"
        onClick={(e) => {
          if (e.target === e.currentTarget && sheetExpanded) {
            setSheetExpanded(false);
          }
        }}
        onTouchStart={onImageTouchStart}
        onTouchMove={onImageTouchMove}
        onTouchEnd={onImageTouchEnd}
        onTouchCancel={onImageTouchEnd}
      >
        {hasPrev && (
          <button
            onClick={handlePrev}
            aria-label="Previous photo"
            className="
              hidden lg:flex
              absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white
              shadow-lg backdrop-blur hover:bg-black/70 transition-colors
            "
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {hasNext && (
          <button
            onClick={handleNext}
            aria-label="Next photo"
            className="
              hidden lg:flex
              absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white
              shadow-lg backdrop-blur hover:bg-black/70 transition-colors
            "
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
        <img
          src={activeUrl}
          alt={`Photo ${image.image_id}`}
          className="max-h-full max-w-full w-auto h-auto rounded-lg object-contain"
          draggable={false}
          style={{
            transform: swipeOffset
              ? `translate3d(${swipeOffset}px, 0, 0)`
              : undefined,
            transition: swipeOffset ? "none" : "transform 200ms ease-out",
            willChange: "transform",
          }}
        />
      </div>

      <div
        className="lg:hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Backdrop dimmer when expanded */}
        {sheetExpanded && (
          <button
            type="button"
            aria-label="Collapse details"
            onClick={() => setSheetExpanded(false)}
            className="fixed inset-x-0 bottom-0 top-0 z-10 bg-black/30"
          />
        )}
        <div
          className={`
            fixed inset-x-0 bottom-0 z-20 rounded-t-2xl bg-white shadow-[0_-8px_24px_rgba(0,0,0,0.25)]
            transition-[max-height,padding] duration-300 ease-out
            ${sheetExpanded ? "max-h-[80vh]" : "max-h-[7.5rem]"}
            overflow-hidden
          `}
        >
          <button
            type="button"
            onClick={() => setSheetExpanded((v) => !v)}
            aria-expanded={sheetExpanded}
            aria-controls="image-modal-sheet-content"
            className="flex w-full items-center justify-center pt-2 pb-1"
          >
            <span className="h-1.5 w-12 rounded-full bg-surface-300" />
          </button>

          {/* Peek row: always visible. Shows score + chevron hint. */}
          <div className="flex items-center justify-between gap-3 px-4 pb-3">
            <div className="flex min-w-0 items-center gap-3">
              <ScoreBadge score={image.score} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-surface-900">
                  Photo #{image.image_id}
                </p>
                <p className="text-xs text-surface-500">
                  {sheetExpanded
                    ? "Swipe down or tap to collapse"
                    : "Tap for details"}
                </p>
              </div>
            </div>
            <ChevronUp
              className={`h-5 w-5 shrink-0 text-surface-400 transition-transform duration-300 ${
                sheetExpanded ? "rotate-180" : ""
              }`}
            />
          </div>

          <div
            id="image-modal-sheet-content"
            className="px-5 pb-6 pt-1"
            style={{
              maxHeight: sheetExpanded ? "calc(80vh - 7.5rem)" : 0,
              opacity: sheetExpanded ? 1 : 0,
              transition: "max-height 300ms ease-out, opacity 200ms ease-out",
            }}
          >
            {DetailsContent}
          </div>
        </div>
      </div>

      <div className="hidden lg:block lg:h-full lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:bg-white lg:p-6">
        {DetailsContent}

        <div className="mt-6 flex items-center justify-center gap-3 text-[11px] text-surface-400">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-surface-200 bg-surface-50 px-1.5 py-0.5 font-mono text-[10px] shadow-sm">
              ←
            </kbd>
            <kbd className="rounded border border-surface-200 bg-surface-50 px-1.5 py-0.5 font-mono text-[10px] shadow-sm">
              →
            </kbd>
            navigate
          </span>
          <span className="text-surface-200">•</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-surface-200 bg-surface-50 px-1.5 py-0.5 font-mono text-[10px] shadow-sm">
              Esc
            </kbd>
            close
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
