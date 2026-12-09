import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  ExternalLink,
  FileSearch,
  LayoutDashboard,
  Menu,
  PackageCheck,
  PackageSearch,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/reports', label: 'All Reports', icon: ClipboardList },
  { to: '/admin/lost-items', label: 'Lost Items', icon: FileSearch },
  { to: '/admin/found-items', label: 'Found Items', icon: PackageSearch },
  { to: '/admin/matches', label: 'AI Matches', icon: Sparkles },
  { to: '/admin/verifications', label: 'Verification Requests', icon: ShieldCheck },
  { to: '/admin/recovery', label: 'Recovery Management', icon: PackageCheck },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { itemsLoading, refreshData } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshData?.();
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-[#14243A] px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>
      <Sidebar
        items={ADMIN_NAV_ITEMS}
        title="Detective Admin"
        badgeText="Administrator Console"
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5EAF0] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#14243A] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <p className="text-sm font-bold text-[#14243A]">
                Administrator: {user?.fullName || 'Platform Moderator'}
              </p>
              <p className="text-xs text-[#64748B]">Verification &amp; Recovery Operations</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || itemsLoading}
              aria-label="Refresh admin data"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing || itemsLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
            >
              Public Site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 focus:outline-none sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
