import { useState, useMemo, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  SlidersHorizontal,
  Star,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useBatchImages } from "../hooks/useBatches";
import { imageApi } from "../api/imageApi";
import ImageGrid from "../components/gallery/ImageGrid";
import ImageModal from "../components/gallery/ImageModal";
import ProcessingStream from "../components/gallery/ProcessingStream";
import StatusBadge from "../components/common/StatusBadge";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";
import { formatDate } from "../utils/helpers";
import { SCORE_THRESHOLDS } from "../utils/constants";
import { useImageSocket } from "../context/ImageSocketContext";

export default function BatchResults() {
  const { batchId } = useParams();
  const {
    batch,
    images: fetchedImages,
    loading,
    error,
    refetch,
  } = useBatchImages(batchId);
  const [selectedImage, setSelectedImage] = useState(null);
  const [bestShotCount, setBestShotCount] = useState(3);
  const [exporting, setExporting] = useState(false);

  const {
    connected,
    registerBatch,
    getStreamedImages,
    isDone,
    getBatchStatus,
  } = useImageSocket();
  const streamedImages = getStreamedImages(batchId);
  const done = isDone(batchId);
  const socketStatus = getBatchStatus(batchId);

  // Use socket status if available, fall back to fetched batch status
  const effectiveStatus = socketStatus ?? batch?.status;
  const isProcessing =
    !done &&
    (effectiveStatus === "PROCESSING" || effectiveStatus === "PENDING");

  // Register batch total with the socket context when batch loads
  useEffect(() => {
    if (batch?.imageCount) {
      registerBatch(batchId, batch.imageCount);
    }
  }, [batch?.imageCount, batchId, registerBatch]);

  // Refetch once when batch completes/fails to get authoritative final data
  useEffect(() => {
    if (done) refetch();
  }, [done, refetch]);

  /**
   * Merge strategy:
   *   - While processing  → prefer the real-time socket images (more up-to-date).
   *     Fetched images that have not yet been superseded by socket events are kept.
   *   - Once done         → use only the fetched images (the authoritative full set).
   *
   * Deduplication is by image `id`; socket images win over fetched images when both exist.
   */
  const mergedImages = useMemo(() => {
    if (!isProcessing && !done) return fetchedImages;

    // Socket is/was active — merge with fetched, socket wins on conflict
    const map = new Map();
    fetchedImages.forEach((img) => map.set(img.image_id, img));
    streamedImages.forEach((img) => map.set(img.image_id, img));
    return Array.from(map.values());
  }, [isProcessing, done, fetchedImages, streamedImages]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await imageApi.exportBestShots(
        batchId,
        SCORE_THRESHOLDS.GOOD,
      );
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `batch-${batchId}-best-shots.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Best shots exported!");
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Button variant="secondary" onClick={refetch}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/batches"
            className="rounded-lg p-2 text-surface-500 hover:bg-surface-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-surface-900">
                Batch #{batchId}
              </h1>
              {batch && <StatusBadge status={batch.status} />}
            </div>
            {batch && (
              <p className="text-sm text-surface-500 mt-0.5">
                Uploaded {formatDate(batch.uploaded_at)} &middot;{" "}
                {batch.imageCount} photo{batch.imageCount !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isProcessing && (
            <Button variant="secondary" onClick={refetch}>
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          )}
          {!isProcessing && mergedImages.length > 0 && (
            <Button onClick={handleExport} loading={exporting}>
              <Download className="h-4 w-4" />
              Export Best Shots
            </Button>
          )}
        </div>
      </div>

      {/* ── Processing: live stream ─────────────────────────────────────── */}
      {isProcessing && (
        <ProcessingStream
          streamedImages={streamedImages}
          total={batch?.imageCount ?? 0}
          connected={connected}
        />
      )}

      {/* ── Done: full sorted grid with controls ────────────────────────── */}
      {!isProcessing && mergedImages.length > 0 && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-surface-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-surface-600">
              <Star className="h-4 w-4 text-yellow-500" />
              <span>
                Top <strong>{bestShotCount}</strong> photos highlighted as best
                shots
              </span>
            </div>
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="h-4 w-4 text-surface-400" />
              <label className="text-sm text-surface-600">Best shots:</label>
              <select
                value={bestShotCount}
                onChange={(e) => setBestShotCount(Number(e.target.value))}
                className="rounded-lg border border-surface-300 px-3 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {[1, 3, 5, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ImageGrid
            images={mergedImages}
            bestShotCount={bestShotCount}
            onImageClick={setSelectedImage}
          />

          <ImageModal
            image={selectedImage}
            images={mergedImages}
            onClose={() => setSelectedImage(null)}
            onNavigate={setSelectedImage}
          />
        </>
      )}

      {!isProcessing && mergedImages.length === 0 && (
        <div className="text-center py-20 text-surface-500">
          No images found in this batch.
        </div>
      )}
    </div>
  );
}
