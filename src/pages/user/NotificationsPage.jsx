import { useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { NotificationCard } from '../../components/dashboard/NotificationCard';
import { EmptyState } from '../../components/common/EmptyState';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearAllNotifications,
  } = useAppData();
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Notifications</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Stay updated on match alerts, verification reviews, and handover approvals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#E5EAF0] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === 'all' ? 'bg-[#14243A] text-white' : 'text-[#64748B]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === 'unread' ? 'bg-[#14243A] text-white' : 'text-[#64748B]'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark All Read
            </button>
          )}

          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearAllNotifications}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No unread notifications right now."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <NotificationCard key={n.id} notification={n} onMarkRead={markNotificationRead} />
          ))}
        </div>
      )}
    </div>
  );
}
