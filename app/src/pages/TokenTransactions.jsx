import { useState, useEffect } from "react";
import { Coins } from "lucide-react";
import { tokensApi } from "../api/tokenApi";
import TokenTransactionsTable from "../components/token/TokenTransactionTable";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";
import EmptyState from "../components/common/EmptyState";

export default function TokenTransactions() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalElements, setTotalElements] = useState(null);

  const fetchRecords = async (pageNum) => {
    setLoading(true);
    try {
      const res = await tokensApi.getTransactions(pageNum);
      const payload = res.data;
      const data = Array.isArray(payload) ? payload : payload.content || [];
      if (pageNum === 0) {
        setRecords(data);
        setTotalElements(payload.totalElements ?? null);
      } else {
        setRecords((prev) => [...prev, ...data]);
      }
      setHasMore(data.length === 10);
    } catch {
      // silently handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(0);
  }, []);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchRecords(nextPage);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">
          Token Transactions
        </h1>
        <p className="text-sm text-surface-500 mt-1">
          A log of all token credits and debits on your account.
          {totalElements !== null && (
            <span className="ml-1 text-surface-400">
              ({totalElements.toLocaleString()} total)
            </span>
          )}
        </p>
      </div>

      {loading && records.length === 0 ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon={Coins}
          title="No token transactions"
          description="Your token usage history will appear here once activity begins."
        />
      ) : (
        <>
          <TokenTransactionsTable records={records} />
          {hasMore && (
            <div className="flex justify-center">
              <Button variant="secondary" onClick={loadMore} loading={loading}>
                Load More
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
