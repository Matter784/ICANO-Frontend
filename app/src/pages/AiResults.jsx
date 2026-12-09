import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAiSearch, useAiSearchImages } from "../hooks/useAiSearch";
import { aiSearchApi } from "../api/aiSearchApi";
import ImageGrid from "../components/gallery/ImageGrid";
import ImageModal from "../components/gallery/ImageModal";
import StatusBadge from "../components/common/StatusBadge";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";
import { formatDate } from "../utils/helpers";

export default function AiResults() {
  const { searchId } = useParams();
  const {
    search,
    loading: searchLoading,
    error: searchError,
    refetch: refetchSearch,
  } = useAiSearch(searchId);
  const {
    images,
    loading: imagesLoading,
    error: imagesError,
    refetch: refetchImages,
  } = useAiSearchImages(searchId);
  const [selectedImage, setSelectedImage] = useState(null);
  const [exporting, setExporting] = useState(false);

  const loading = searchLoading || imagesLoading;
  const error = searchError || imagesError;

  const refetch = () => {
    refetchSearch();
    refetchImages();
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await aiSearchApi.exportSearchImages(searchId);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `search-${searchId}-images.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Images exported!");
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

  const isProcessing =
    search?.status === "PROCESSING" || search?.status === "PENDING";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/ai-history"
            className="rounded-lg p-2 text-surface-500 hover:bg-surface-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-surface-900">
                AI Search #{searchId}
              </h1>
              {search && <StatusBadge status={search.status} />}
            </div>
            {search && (
              <p className="text-sm text-surface-500 mt-0.5">
                Searched {formatDate(search.createdAt)} &middot;{" "}
                {search.imageCount ?? images.length} results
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
          {!isProcessing && images.length > 0 && (
            <Button onClick={handleExport} loading={exporting}>
              <Download className="h-4 w-4" />
              Export Images
            </Button>
          )}
        </div>
      </div>

      {/* Query message pill */}
      {search?.message && (
        <div className="flex items-start gap-2 rounded-xl border border-surface-200 bg-white px-4 py-3">
          <MessageSquare className="h-4 w-4 mt-0.5 shrink-0 text-brand-500" />
          <p className="text-sm text-surface-700">
            <span className="font-medium text-surface-500 mr-2">Query:</span>
            {search.message}
          </p>
        </div>
      )}

      {/* Processing state */}
      {isProcessing && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="relative mb-6">
            <div className="h-16 w-16 rounded-full border-4 border-brand-100" />
            <Loader2 className="absolute inset-0 m-auto h-10 w-10 text-brand-600 animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-surface-800">
            Searching Your Images
          </h2>
          <p className="mt-2 text-sm text-surface-500 max-w-md">
            Our AI is scanning your library for images that match your query.
            This usually takes a few moments.
          </p>
          <Button variant="secondary" className="mt-6" onClick={refetch}>
            <RefreshCw className="h-4 w-4" />
            Check Status
          </Button>
        </div>
      )}

      {/* Results */}
      {!isProcessing && images.length > 0 && (
        <>
          <ImageGrid images={images} onImageClick={setSelectedImage} />

          <ImageModal
            image={selectedImage}
            images={images}
            onClose={() => setSelectedImage(null)}
            onNavigate={setSelectedImage}
          />
        </>
      )}

      {!isProcessing && images.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Sparkles className="h-10 w-10 text-surface-300 mb-3" />
          <p className="text-surface-500">
            No matching images found for this query.
          </p>
        </div>
      )}
    </div>
  );
}
