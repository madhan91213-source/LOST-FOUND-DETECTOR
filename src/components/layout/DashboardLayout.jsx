import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  FilePlus2,
  FolderSearch,
  LayoutDashboard,
  MapPinCheckInside,
  Menu,
  PackageCheck,
  RefreshCw,
  Search,
  Sparkles,
  UserCircle,
  ExternalLink,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';

const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore Items', icon: Search },
  { to: '/dashboard/report-lost', label: 'Report Lost Item', icon: FilePlus2 },
  { to: '/dashboard/report-found', label: 'Report Found Item', icon: PackageCheck },
  { to: '/dashboard/my-reports', label: 'My Reports', icon: FolderSearch },
  { to: '/dashboard/matches', label: 'Potential Matches', icon: Sparkles },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/dashboard/recovery', label: 'Recovery Tracking', icon: MapPinCheckInside },
  { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { notifications, itemsLoading, refreshData } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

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
        items={USER_NAV_ITEMS}
        title="Lost & Found"
        badgeText="Member Workspace"
        unreadCount={unreadCount}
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
              aria-label="Open dashboard menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#14243A] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <p className="text-sm font-bold text-[#14243A]">Welcome, {user?.fullName || 'Member'}</p>
              <p className="text-xs text-[#64748B]">Public Recovery Account</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || itemsLoading}
              title="Refresh reports, matches, and notifications"
              aria-label="Refresh workspace data"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing || itemsLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
            >
              Explore Items
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/dashboard/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#14243A] hover:border-[#0E9F6E]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0E9F6E] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 focus:outline-none sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
