import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Gem, Users, BarChart3, Settings } from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plans', label: 'Subscription Plans', icon: Gem },
  { to: '/customers', label: 'Customers', icon: Users, soon: true },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, soon: true },
  { to: '/settings', label: 'Settings', icon: Settings, soon: true },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-16 left-0 z-20 h-[calc(100vh-4rem)] w-64 border-r border-surface-200
          bg-white transition-transform duration-200
          lg:sticky lg:top-16 lg:translate-x-0 lg:self-start
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="border-b border-surface-100 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-surface-400">
            Admin
          </p>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {links.map(({ to, label, icon: Icon, soon }) => (
            <NavLink
              key={to}
              to={soon ? '#' : to}
              onClick={(e) => {
                if (soon) e.preventDefault();
                else onClose?.();
              }}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  soon
                    ? 'cursor-not-allowed text-surface-400'
                    : isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                {label}
              </span>
              {soon && (
                <span className="rounded-full bg-surface-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-surface-500">
                  Soon
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
