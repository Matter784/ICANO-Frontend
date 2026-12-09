import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/helpers";

const TYPE_STYLES = {
  CREDIT: "text-emerald-600 font-semibold",
  ADJUSTMENT_CREDIT: "text-emerald-600 font-semibold",
  DEBIT: "text-red-500 font-semibold",
  ADJUSTMENT_DEBIT: "text-red-500 font-semibold",
};

const TYPE_LABELS = {
  CREDIT: "Credit",
  ADJUSTMENT_CREDIT: "Adjustment (Credit)",
  DEBIT: "Debit",
  ADJUSTMENT_DEBIT: "Adjustment (Debit)",
};

export default function TokenTransactionsTable({ records }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-100 bg-surface-50">
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Date
            </th>
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Type
            </th>
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Amount
            </th>
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Balance After
            </th>
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Reference
            </th>
            <th className="px-4 py-3 text-left font-medium text-surface-600">
              Description
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {records.map((record, index) => {
            const isCredit =
              record.transactionType === "CREDIT" ||
              record.transactionType === "ADJUSTMENT_CREDIT";
            return (
              <tr
                key={record.referenceId ?? index}
                className="hover:bg-surface-50 transition-colors"
              >
                <td className="px-4 py-3 text-surface-700">
                  {formatDate(record.createdAt)}
                </td>
                <td
                  className={`px-4 py-3 ${TYPE_STYLES[record.transactionType] ?? "text-surface-700"}`}
                >
                  {TYPE_LABELS[record.transactionType] ??
                    record.transactionType}
                </td>
                <td
                  className={`px-4 py-3 font-medium tabular-nums ${isCredit ? "text-emerald-600" : "text-red-500"}`}
                >
                  {isCredit ? "+" : "-"}
                  {Math.abs(record.amount).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-surface-700 tabular-nums">
                  {record.balanceAfter?.toLocaleString() ?? "—"}
                </td>
                <td className="px-4 py-3">
                  {record.referenceType || record.referenceId ? (
                    <span className="text-xs text-surface-400 font-mono">
                      {[record.referenceType, record.referenceId]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  ) : (
                    <span className="text-surface-300">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-surface-600 max-w-xs truncate">
                  {record.description ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
