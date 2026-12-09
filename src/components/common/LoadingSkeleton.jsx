export function LoadingSkeleton({ variant = 'card', count = 3 }) {
  if (variant === 'table') {
    return (
      <div className="space-y-3 rounded-2xl border border-[#E5EAF0] bg-white p-5" aria-busy="true" aria-label="Loading table content">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-4 border-t border-[#E5EAF0] pt-3">
            <div className="h-4 animate-pulse rounded bg-slate-100" />
            <div className="h-4 animate-pulse rounded bg-slate-100" />
            <div className="h-4 animate-pulse rounded bg-slate-100" />
            <div className="h-4 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white p-4">
          <div className="h-44 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="mt-4 h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
