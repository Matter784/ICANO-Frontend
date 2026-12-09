import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Modal from '../common/AdminModal';
import Button from '../common/Button';
import TextInput from '../common/TextInput';
import SelectInput from '../common/SelectInput';
import { BILLING_INTERVALS } from '../../utils/constants';

const emptyRow = () => ({
  name: '',
  description: '',
  priceInCents: '',
  currency: 'ZAR',
  billingInterval: 'month',
  tokens: '',
});

export default function CreatePlanModal({ open, onClose, onCreate }) {
  const [plan, setPlan] = useState({ name: '', description: '' });
  const [rows, setRows] = useState([emptyRow()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [rowErrors, setRowErrors] = useState([]);

  const updatePlan = (key) => (e) =>
    setPlan((prev) => ({ ...prev, [key]: e.target.value }));

  const updateRow = (index, key) => (e) => {
    const value = e.target.value;
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)),
    );
    setRowErrors((prev) => {
      const next = [...prev];
      if (next[index]?.[key]) {
        delete next[index][key];
        if (Object.keys(next[index]).length === 0) delete next[index];
      }
      return next;
    });
  };

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);
  const removeRow = (index) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((_, i) => i !== index));
    setRowErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const reset = () => {
    setPlan({ name: '', description: '' });
    setRows([emptyRow()]);
    setError('');
    setRowErrors([]);
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError('');
    setRowErrors([]);

    const newRowErrors = rows.map((r) => {
      const errs = {};
      if (!r.name || r.name.length < 3 || r.name.length > 25)
        errs.name = '3–25 characters required';
      if (
        !r.description ||
        r.description.length < 3 ||
        r.description.length > 250
      )
        errs.description = '3–250 characters required';
      const cents = Number(r.priceInCents);
      if (!r.priceInCents || !Number.isFinite(cents) || cents < 0)
        errs.priceInCents = 'Price (in cents) is required';
      if (!r.currency || r.currency.length < 2 || r.currency.length > 5)
        errs.currency = 'Currency is required';
      if (!r.billingInterval) errs.billingInterval = 'Required';
      const tokens = Number(r.tokens);
      if (!r.tokens || !Number.isFinite(tokens) || tokens < 0)
        errs.tokens = 'Tokens is required';
      return errs;
    });

    if (newRowErrors.some((e) => Object.keys(e).length > 0)) {
      setRowErrors(newRowErrors);
      setError('Please fix the highlighted fields');
      return;
    }

    const payload = {
      name: plan.name.trim(),
      description: plan.description.trim(),
      pricePlans: rows.map((r) => ({
        name: r.name.trim(),
        description: r.description.trim(),
        priceInCents: Number(r.priceInCents),
        currency: r.currency.trim().toUpperCase(),
        billingInterval: r.billingInterval,
        tokens: Number(r.tokens),
      })),
    };

    setSubmitting(true);
    try {
      await onCreate(payload);
      reset();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to create plan. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="New subscription plan"
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            loading={submitting}
            onClick={handleSubmit}
          >
            Create plan
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput
            label="Plan name"
            name="plan-name"
            value={plan.name}
            onChange={updatePlan('name')}
            placeholder="e.g. Pro Photographer"
            required
            minLength={3}
            maxLength={25}
          />
          <TextInput
            label="Plan description"
            name="plan-description"
            value={plan.description}
            onChange={updatePlan('description')}
            placeholder="Short summary for customers"
            required
            minLength={3}
            maxLength={250}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-medium text-surface-700">Price plans</h3>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 rounded-md border border-surface-200 px-2 py-1 text-xs font-medium text-surface-600 hover:bg-surface-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add price plan
            </button>
          </div>

          <div className="space-y-3">
            {rows.map((row, i) => (
              <div
                key={i}
                className="rounded-xl border border-surface-200 bg-surface-50/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                    Price plan #{i + 1}
                  </p>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(i)}
                      className="rounded-md p-1 text-surface-400 hover:bg-white hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <TextInput
                    label="Price plan name"
                    name={`pp-name-${i}`}
                    value={row.name}
                    onChange={updateRow(i, 'name')}
                    placeholder="e.g. Monthly"
                    required
                    minLength={3}
                    maxLength={25}
                    error={rowErrors[i]?.name}
                  />
                  <TextInput
                    label="Description"
                    name={`pp-desc-${i}`}
                    value={row.description}
                    onChange={updateRow(i, 'description')}
                    placeholder="What this tier offers"
                    required
                    minLength={3}
                    maxLength={250}
                    error={rowErrors[i]?.description}
                  />
                  <TextInput
                    label="Price (in cents)"
                    name={`pp-cents-${i}`}
                    type="number"
                    value={row.priceInCents}
                    onChange={updateRow(i, 'priceInCents')}
                    placeholder="e.g. 19900"
                    required
                    min="0"
                    error={rowErrors[i]?.priceInCents}
                  />
                  <TextInput
                    label="Currency"
                    name={`pp-currency-${i}`}
                    value={row.currency}
                    onChange={updateRow(i, 'currency')}
                    placeholder="ZAR"
                    required
                    maxLength={5}
                    minLength={2}
                    error={rowErrors[i]?.currency}
                  />
                  <SelectInput
                    label="Billing interval"
                    name={`pp-interval-${i}`}
                    value={row.billingInterval}
                    onChange={updateRow(i, 'billingInterval')}
                    options={BILLING_INTERVALS}
                    required
                    error={rowErrors[i]?.billingInterval}
                  />
                  <TextInput
                    label="Tokens included"
                    name={`pp-tokens-${i}`}
                    type="number"
                    value={row.tokens}
                    onChange={updateRow(i, 'tokens')}
                    placeholder="e.g. 1000"
                    required
                    min="0"
                    error={rowErrors[i]?.tokens}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
