import { useAiSearchHistory } from "../hooks/useAiSearch";
import AiSearchList from "../components/ai/AiSearchList";
import Spinner from "../components/common/Spinner";
import EmptyState from "../components/common/EmptyState";
import { Sparkles } from "lucide-react";

export default function AiHistory() {
  const { searches, loading } = useAiSearchHistory();

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-surface-900">AI History</h1>

      <p className="text-sm text-surface-500 mt-1">
        View all your past AI image searches and their results.
      </p>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : searches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No AI searches yet"
          description="Use the AI search to find matching images. Your history will appear here."
        />
      ) : (
        <div className="mt-6">
          <AiSearchList searches={searches} />
        </div>
      )}
    </div>
  );
}
