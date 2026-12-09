import { useMemo } from "react";
import { Camera } from "lucide-react";

const SCORE_LABEL = (score) => {
  if (score >= 85) return { label: "excellent", cls: "score-good" };
  if (score >= 70) return { label: "good", cls: "score-good" };
  if (score >= 50) return { label: "fair", cls: "score-mid" };
  return { label: "poor", cls: "score-low" };
};

/**
 * Displays images as they stream in via WebSocket, with placeholder slots
 * for images not yet processed.
 *
 * variables:
 *   streamedImages  ImageDto[]   — images received so far over the socket
 *   total           number  — total images in the batch
 *   connected       boolean — whether the socket is currently live
 */
export default function ProcessingStream({ streamedImages, total, connected }) {
  const processed = streamedImages.length;
  const pct = total > 0 ? Math.round((processed / total) * 100) : 0;

  // Stable placeholder slots — total minus already-received
  const placeholderCount = Math.max(0, total - processed);
  const placeholders = useMemo(
    () => Array.from({ length: placeholderCount }),
    [placeholderCount],
  );

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="rounded-xl border border-surface-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-surface-800">
            {processed} of {total} analyzed
          </p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              connected
                ? "bg-emerald-50 text-emerald-700"
                : "bg-surface-100 text-surface-500"
            }`}
          >
            {connected && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            )}
            {connected ? "Live" : "Connecting…"}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Image grid — processed cards + placeholder slots */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {streamedImages.map((image, i) => {
          const { label, cls } = SCORE_LABEL(image.score * 100);
          return (
            <div
              key={image.image_id}
              className="group overflow-hidden rounded-xl border border-surface-200 bg-white animate-fade-in-up"
              style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface-100">
                {image.url ? (
                  <img
                    src={image.url}
                    alt={image.originalFilename ?? "processed image"}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Camera className="h-6 w-6 text-surface-300" />
                  </div>
                )}
              </div>

              <div className="p-2">
                <p className="truncate text-[11px] text-surface-500 mb-1">
                  {image.originalFilename ?? `image-${image.image_id}`}
                </p>
                <span className={`score-pill ${cls}`}>
                  {Math.round(image.score * 100, 3)} — {label}
                </span>
              </div>
            </div>
          );
        })}

        {/* Placeholder slots for unprocessed images */}
        {placeholders.map((_, i) => (
          <div
            key={`placeholder-${processed + i}`}
            className="aspect-[4/3] rounded-xl border border-dashed border-surface-200 flex items-center justify-center"
          >
            <Camera className="h-5 w-5 text-surface-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
