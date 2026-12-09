import { Gem, Trash2, Coins, CalendarClock } from 'lucide-react';
import Button from '../common/Button';
import { formatCurrency, formatNumber } from '../../utils/helpers';

function PricePlanRow({ pricePlan, onDelete, deleting }) {
  const interval = pricePlan.billing_interval;
  const isMonthly = interval === 'MONTHLY';

  return (
    <div className="rounded-xl border border-surface-200 bg-surface-50/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`
                inline-flex items-center gap-1 rounded-full px-2.5 py-0.5
                text-[11px] font-semibold uppercase tracking-wider
                ${isMonthly
                  ? 'bg-brand-50 text-brand-700'
                  : 'bg-amber-50 text-amber-700'}
              `}
            >
              <CalendarClock className="h-3 w-3" />
              {interval || '—'}
            </span>
            <h4 className="text-sm font-semibold text-surface-900">
              {pricePlan.name || 'Untitled price plan'}
            </h4>
          </div>
          {pricePlan.description && (
            <p className="mt-1 text-xs text-surface-500 line-clamp-2">
              {pricePlan.description}
            </p>
          )}
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(pricePlan)}
          loading={deleting}
          className="shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wider text-surface-400">
            Price
          </dt>
          <dd className="mt-0.5 font-semibold text-surface-900 whitespace-nowrap">
            <span className="block truncate">
              {pricePlan.price != null
                ? formatCurrency(Math.round(Number(pricePlan.price) * 100))
                : '—'}
            </span>
            {interval && (
              <span className="ml-1 text-xs font-normal text-surface-500">
                /{isMonthly ? 'month' : 'year'}
              </span>
            )}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wider text-surface-400">
            Tokens
          </dt>
          <dd className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-semibold text-surface-900">
            <Coins className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="truncate">
              {pricePlan.tokens != null ? formatNumber(pricePlan.tokens) : '—'}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function PlanCard({ plan, onDeletePricePlan, deletingPricePlanId }) {
  const pricePlans = Array.isArray(plan?.price_plans) ? plan.price_plans : [];
  const planId = plan.subscription_id;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-surface-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Gem className="h-5 w-5" />
        </div>
        <span className="rounded-full bg-surface-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-surface-600">
          #{planId}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-surface-900">{plan.name}</h3>
      <p className="mt-1 text-sm text-surface-500 line-clamp-3 min-h-[3rem]">
        {plan.description || 'No description provided.'}
      </p>

      <div className="mt-5 flex-1">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-surface-500">
            Price plans
          </p>
          <span className="text-[11px] text-surface-400">
            {pricePlans.length} {pricePlans.length === 1 ? 'option' : 'options'}
          </span>
        </div>

        {pricePlans.length === 0 ? (
          <p className="rounded-lg border border-dashed border-surface-200 px-3 py-4 text-center text-xs text-surface-400">
            No price plans configured for this subscription.
          </p>
        ) : (
          <div className="space-y-3">
            {pricePlans.map((pp) => (
              <PricePlanRow
                key={pp.plan_id}
                pricePlan={pp}
                onDelete={onDeletePricePlan}
                deleting={deletingPricePlanId === pp.plan_id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}