import { Link } from "react-router-dom";
import { useEffect } from "react";
import {
  Images,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/helpers";
import { useImageSocket } from "../../context/ImageSocketContext";

const statusIcons = {
  PENDING: Clock,
  PROCESSING: Loader2,
  COMPLETED: CheckCircle2,
  FAILED: AlertCircle,
};

export default function BatchCard({ batch }) {
  const {
    connected,
    registerBatch,
    getStreamedImages,
    isDone,
    getBatchStatus,
  } = useImageSocket();

  useEffect(() => {
    if (batch?.imageCount) {
      registerBatch(batch.batchId, batch.imageCount);
    }
  }, [batch?.imageCount, batch?.batch_id, registerBatch]);

  const streamedImages = getStreamedImages(batch.batch_id);
  const done = isDone(batch.batch_id);
  const socketStatus = getBatchStatus(batch.batch_id);

  const effectiveStatus = socketStatus ?? batch?.status;

  const Icon = statusIcons[effectiveStatus] || Clock;

  return (
    <Link
      to={`/batches/${batch.batch_id}`}
      className="group flex items-center gap-4 rounded-xl border border-surface-200 bg-white p-4 transition-all hover:shadow-md hover:border-brand-200"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition-colors">
        {effectiveStatus === "PROCESSING" ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <Icon className="h-6 w-6" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-surface-900">
          Batch #{batch.batch_id}
        </p>

        <p className="text-xs text-surface-500 mt-0.5">
          Uploaded {formatDate(batch.uploaded_at)}
        </p>

        {effectiveStatus === "PROCESSING" && (
          <span className="mt-1 inline-block text-xs font-medium text-brand-600">
            {streamedImages.length}/{batch.imageCount}
          </span>
        )}
      </div>

      <StatusBadge status={effectiveStatus} />
    </Link>
  );
}
