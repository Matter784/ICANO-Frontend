import { Link } from 'react-router-dom';
import { Gem, Plus, Users, Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { plansApi } from '../api/plansApi';
import Spinner from '../components/common/Spinner';
import Button from '../components/common/Button';

function StatCard({ icon: Icon, label, value, hint, loading }) {
  return (
    <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-surface-400">
            {label}
          </p>
          {loading ? (
            <div className="mt-1 h-6 w-16 rounded skeleton" />
          ) : (
            <p className="mt-0.5 text-2xl font-bold text-surface-900">{value}</p>
          )}
          {hint && (
            <p className="mt-0.5 text-xs text-surface-500">{hint}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [planCount, setPlanCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    plansApi
      .list()
      .then((res) => {
        if (!alive) return;
        setPlanCount(Array.isArray(res.data) ? res.data.length : 0);
      })
      .catch(() => {
        if (!alive) return;
        setPlanCount(0);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">
          Welcome back{user?.name ? `, ${user.name}` : ''}
        </h1>
        <p className="mt-1 text-sm text-surface-500">
          Here&apos;s a quick look at the ICANON platform.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Gem}
          label="Subscription plans"
          value={planCount ?? '—'}
          hint="Live on the platform"
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="Customers"
          value="—"
          hint="Coming soon"
        />
        <StatCard
          icon={Activity}
          label="Active sessions"
          value="—"
          hint="Coming soon"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-surface-900">
              Manage subscription plans
            </h2>
            <p className="mt-1 text-sm text-surface-500">
              Create new plans or remove ones that are no longer offered.
            </p>
          </div>
          <Link to="/plans">
            <Button>
              <Plus className="h-4 w-4" />
              Go to plans
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
