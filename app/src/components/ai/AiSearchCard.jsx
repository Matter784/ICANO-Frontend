import { Link } from "react-router-dom";
import {
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/helpers";

const statusIcons = {
  PENDING: Clock,
  PROCESSING: Loader2,
  COMPLETED: CheckCircle2,
  FAILED: AlertCircle,
};

export default function AiSearchCard({ search }) {
  const Icon = statusIcons[search.status] || Clock;

  return (
    <Link
      to={`/ai-history/${search.searchId}`}
      className="group flex items-center gap-4 rounded-xl border border-surface-200 bg-white p-4 transition-all hover:shadow-md hover:border-brand-200"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition-colors">
        {search.status === "PROCESSING" ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <Sparkles className="h-6 w-6" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-surface-900 truncate">
          {search.message}
        </p>
        <p className="text-xs text-surface-500 mt-0.5">
          {formatDate(search.createdAt)}
          {search.imageCount != null && (
            <span className="ml-2 text-surface-400">
              &middot; {search.imageCount} results
            </span>
          )}
        </p>
      </div>
      <StatusBadge status={search.status} />
    </Link>
  );
}
