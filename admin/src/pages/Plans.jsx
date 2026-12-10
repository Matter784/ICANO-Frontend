import { useEffect, useState, useCallback } from 'react';
import { Gem, Plus, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { plansApi } from '../api/plansApi';
import Spinner from '../components/common/Spinner';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import PlanCard from '../components/plans/PlanCard';
import CreatePlanModal from '../components/plans/CreatePlanModal';
import Modal from '../components/common/AdminModal';

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [pricePlanToDelete, setPricePlanToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await plansApi.list();
      setPlans(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load subscription plans.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleCreate = async (payload) => {
    await plansApi.create(payload);
    toast.success('Plan created');
    fetchPlans();
  };

  const handleDelete = async () => {
    if (!pricePlanToDelete) return;
    setDeleting(true);
    try {
      await plansApi.remove(pricePlanToDelete.plan_id);
      toast.success(
        `Deleted "${pricePlanToDelete.name}" (${pricePlanToDelete.billing_interval})`,
      );
      setPricePlanToDelete(null);
      fetchPlans();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete price plan. Please try again.',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Subscription Plans</h1>
          <p className="mt-1 text-sm text-surface-500">
            Create and manage the plans and price options available to customers.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New plan
        </Button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-surface-200 bg-white">
          <EmptyState
            icon={Gem}
            title="No subscription plans yet"
            description="Get started by creating your first plan."
            action={
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Create plan
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.subscription_id}
              plan={plan}
              onDeletePricePlan={setPricePlanToDelete}
              deletingPricePlanId={
                deleting ? pricePlanToDelete?.plan_id : null
              }
            />
          ))}
        </div>
      )}

      <CreatePlanModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
      />

      <Modal
        open={!!pricePlanToDelete}
        onClose={() => (deleting ? null : setPricePlanToDelete(null))}
        title="Delete price plan?"
        maxWidth="max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setPricePlanToDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete price plan
            </Button>
          </div>
        }
      >
        <p className="text-sm text-surface-600">
          Are you sure you want to delete the{' '}
          <span className="font-semibold text-surface-900">
            {pricePlanToDelete?.billing_interval || ''}
          </span>{' '}
          price plan{' '}
          <span className="font-semibold text-surface-900">
            &ldquo;{pricePlanToDelete?.name}&rdquo;
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}