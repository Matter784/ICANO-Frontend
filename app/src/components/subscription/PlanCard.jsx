import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import Button from '../common/Button';

function intervalLabel(interval) {
  return interval === 'MONTHLY' ? 'month' : 'year';
}

function BillingToggle({ value, options, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Billing interval"
      className="inline-flex rounded-full border border-surface-200 bg-surface-50 p-1 text-sm"
    >
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt)}
            className={`
              rounded-full px-4 py-1.5 font-medium transition-colors
              ${active
                ? 'bg-white text-surface-900 shadow-sm'
                : 'text-surface-500 hover:text-surface-700'}
            `}
          >
            {opt === 'MONTHLY' ? 'Monthly' : 'Yearly'}
          </button>
        );
      })}
    </div>
  );
}

export default function PlanCard({ plan, isCurrentPlan, onSelect, loading }) {
  const pricePlans = useMemo(
    () => (Array.isArray(plan?.price_plans) ? plan.price_plans : []),
    [plan?.price_plans],
  );

  const availableIntervals = useMemo(
    () => [...new Set(pricePlans.map((p) => p.billing_interval))],
    [pricePlans],
  );

  const initialInterval = availableIntervals.includes('MONTHLY')
    ? 'MONTHLY'
    : availableIntervals[0] || 'MONTHLY';

  const [interval, setInterval] = useState(initialInterval);

  const selected = pricePlans.find((p) => p.billing_interval === interval)
    || pricePlans[0]
    || null;

  const hasPrice = selected && selected.price > 0;
  const formattedPrice =
    selected && selected.price != null
      ? `R${Number(selected.price).toLocaleString('en-ZA', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })}`
      : 'Free';

  const handleSelect = () => {
    if (!selected) return;
    onSelect(plan, selected);
  };

  return (
    <div
      className={`
        relative flex flex-col rounded-2xl border-2 bg-white p-6 transition-all
        ${isCurrentPlan
          ? 'border-brand-500 shadow-lg shadow-brand-100'
          : 'border-surface-200 hover:border-brand-200'}
      `}
    >
      {isCurrentPlan && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold text-white">
          Current Plan
        </div>
      )}

      <h3 className="text-xl font-bold text-surface-900">{plan.name}</h3>
      <p className="mt-1 text-sm text-surface-500">{plan.description}</p>

      <div className="mt-5 flex justify-center">
        {availableIntervals.length > 1 ? (
          <BillingToggle
            value={interval}
            options={availableIntervals}
            onChange={setInterval}
          />
        ) : (
          <span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-surface-600">
            {availableIntervals[0] === 'MONTHLY' ? 'Monthly' : 'Yearly'}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-baseline justify-center gap-1">
        <span className="text-3xl font-extrabold text-surface-900">
          {formattedPrice}
        </span>
        {selected && hasPrice && (
          <span className="text-sm text-surface-500">
            /{intervalLabel(selected.billing_interval)}
          </span>
        )}
      </div>

      {selected?.tokens != null && (
        <p className="mt-1 text-center text-xs text-surface-500">
          Includes {Number(selected.tokens).toLocaleString('en-ZA')} tokens
        </p>
      )}

      {selected?.description && (
        <p className="mt-4 text-center text-sm text-surface-600">
          {selected.description}
        </p>
      )}

      <ul className="mt-6 flex-1 space-y-3">
        {(plan.features || []).map((feature, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2 text-sm text-surface-600"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        {isCurrentPlan ? (
          <Button variant="secondary" className="w-full" disabled>
            Active
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={handleSelect}
            loading={loading}
            disabled={!selected}
          >
            {hasPrice ? 'Subscribe' : 'Get Started'}
          </Button>
        )}
      </div>
    </div>
  );
}