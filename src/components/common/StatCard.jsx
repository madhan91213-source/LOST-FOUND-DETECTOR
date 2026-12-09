export function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy', trend }) {
  const accentStyles = {
    navy: 'bg-[#14243A]/8 text-[#14243A]',
    emerald: 'bg-[#DDF7EC] text-[#0E9F6E]',
    amber: 'bg-amber-50 text-amber-700',
    sky: 'bg-sky-50 text-sky-700',
  };

  return (
    <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#64748B]">{title}</p>
          <p className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#14243A]">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentStyles[accent] || accentStyles.navy}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-[#64748B]">
          {trend && <span className="font-semibold text-[#0E9F6E]">{trend}</span>}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
