import { Link, NavLink } from 'react-router-dom';
import { LogOut, SearchCheck, X } from 'lucide-react';

export function Sidebar({
  items,
  title,
  badgeText,
  onLogout,
  mobileOpen,
  onCloseMobile,
  unreadCount = 0,
}) {
  const linkClass = ({ isActive }) =>
    `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#0E9F6E] text-white shadow-xs'
        : 'text-slate-300 hover:bg-white/8 hover:text-white'
    }`;

  const content = (
    <div className="flex h-full flex-col bg-[#0B1728] text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14243A] text-[#0E9F6E]">
            <SearchCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-[var(--font-display)] text-sm font-bold text-white">
              {title}
            </span>
            {badgeText && (
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#0E9F6E]">
                {badgeText}
              </span>
            )}
          </div>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label={`${title} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={linkClass}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {item.showBadge && unreadCount > 0 && (
                <span className="rounded-full bg-[#DDF7EC] px-2 py-0.5 text-[11px] font-bold text-[#0B1728]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1728]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
