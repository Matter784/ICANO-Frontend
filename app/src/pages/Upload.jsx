import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { imageApi } from "../api/imageApi";
import DropZone from "../components/upload/DropZone";
import FilePreviewGrid from "../components/upload/FilePreviewGrid";
import UploadProgress from "../components/upload/UploadProgress";
import Button from "../components/common/Button";

export default function Upload() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [upscale, setUpscale] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | uploading | complete | error

  const handleFilesSelected = useCallback((newFiles) => {
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleRemove = useCallback((idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Please select at least one photo");
      return;
    }

    setStatus("uploading");
    setProgress(0);

    try {
      const res = await imageApi.uploadBatch(
        files,
        (pct) => setProgress(pct),
        upscale,
      );
      setStatus("complete");
      toast.success("Photos uploaded successfully!");
      // Navigate to batch results after short delay
      setTimeout(() => {
        navigate(`/batches/${res.data.batch_id}`);
      }, 1500);
    } catch (err) {
      setStatus("error");
      toast.error(
        err.response.data.message || "Upload failed. Please try again.",
      );
    }
  };

  const handleReset = () => {
    setFiles([]);
    setUpscale(false);
    setProgress(0);
    setStatus("idle");
  };

  const isUploading = status === "uploading";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Upload Photos</h1>
        <p className="text-sm text-surface-500 mt-1">
          Drop your photos below and we&apos;ll analyze them for quality.
        </p>
      </div>

      {/* Dropzone or progress */}
      {status === "idle" || status === "error" ? (
        <>
          <DropZone
            onFilesSelected={handleFilesSelected}
            disabled={isUploading}
          />
          <FilePreviewGrid files={files} onRemove={handleRemove} />

          {files.length > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-surface-200 bg-white p-4">
              <p className="text-sm text-surface-600">
                <span className="font-semibold text-surface-900">
                  {files.length}
                </span>{" "}
                photo{files.length !== 1 ? "s" : ""} selected
              </p>
              <div className="flex items-center gap-4">
                {/* Upscale toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-sm text-surface-600">Upscale</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={upscale}
                    onClick={() => setUpscale((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      upscale ? "bg-brand-500" : "bg-surface-200"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
                        upscale ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </label>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={handleReset}>
                    Clear All
                  </Button>
                  <Button onClick={handleUpload}>Upload & Analyze</Button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <UploadProgress
          progress={progress}
          status={status}
          fileCount={files.length}
        />
      )}
    </div>
  );
}
