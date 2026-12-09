import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, MessageSquare, ShieldAlert, Sparkles, Truck } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

const TYPE_ICONS = {
  match_alert: { icon: Sparkles, style: 'bg-sky-50 text-sky-700' },
  chat_message: { icon: MessageSquare, style: 'bg-[#DDF7EC] text-[#0E9F6E]' },
  verification_request: { icon: ShieldAlert, style: 'bg-amber-50 text-amber-700' },
  ownership_confirmed: { icon: CheckCircle2, style: 'bg-[#DDF7EC] text-[#0E9F6E]' },
  recovery_update: { icon: Truck, style: 'bg-slate-100 text-[#14243A]' },
  item_returned: { icon: CheckCircle2, style: 'bg-[#DDF7EC] text-[#0E9F6E]' },
};

export function NotificationCard({ notification, onMarkRead }) {
  const meta = TYPE_ICONS[notification.type] || { icon: Bell, style: 'bg-slate-100 text-[#14243A]' };
  const Icon = meta.icon;

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
        notification.read
          ? 'border-[#E5EAF0] bg-white'
          : 'border-[#0E9F6E]/40 bg-[#DDF7EC]/20'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.style}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#14243A]">{notification.title}</h3>
            {!notification.read && (
              <span className="rounded-full bg-[#0E9F6E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                New
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#64748B]">{notification.message}</p>
          <p className="mt-1.5 text-xs text-[#64748B]">{formatRelativeTime(notification.createdAt)}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        {!notification.read && onMarkRead && (
          <button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            className="rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#14243A]"
          >
            Mark Read
          </button>
        )}
        {notification.actionUrl && (
          <Link
            to={notification.actionUrl}
            onClick={() => !notification.read && onMarkRead?.(notification.id)}
            className="rounded-lg bg-[#14243A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B1728]"
          >
            {notification.actionUrl.includes('/dashboard/matches') ? 'View Match' : 'View'}
          </Link>
        )}
      </div>
    </div>
  );
}
