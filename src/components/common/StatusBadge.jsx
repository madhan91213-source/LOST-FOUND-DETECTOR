const STATUS_STYLES = {
  lost: 'bg-amber-50 text-amber-800 border-amber-200',
  found: 'bg-[#DDF7EC] text-[#0B6E4F] border-[#A7E8CE]',
  open: 'bg-slate-100 text-slate-700 border-slate-200',
  match_found: 'bg-sky-50 text-sky-800 border-sky-200',
  verification_pending: 'bg-amber-50 text-amber-800 border-amber-200',
  pending_review: 'bg-amber-50 text-amber-800 border-amber-200',
  pending_admin_review: 'bg-amber-50 text-amber-800 border-amber-200',
  ready_for_submission: 'bg-sky-50 text-sky-800 border-sky-200',
  verified: 'bg-[#DDF7EC] text-[#0B6E4F] border-[#A7E8CE]',
  approved: 'bg-[#DDF7EC] text-[#0B6E4F] border-[#A7E8CE]',
  handover_approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  returned: 'bg-[#DDF7EC] text-[#0E9F6E] border-[#8CE0BF]',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
  dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
  owner_confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  finder_verified: 'bg-amber-50 text-amber-800 border-amber-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  active: 'bg-[#DDF7EC] text-[#0B6E4F] border-[#A7E8CE]',
  suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  not_started: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_LABELS = {
  lost: 'Lost',
  found: 'Found',
  open: 'Open',
  match_found: 'Match Found',
  verification_pending: 'Verification Pending',
  pending_review: 'Pending Review',
  pending_admin_review: 'Pending Admin Review',
  ready_for_submission: 'Ready to Verify',
  verified: 'Verified',
  approved: 'Approved',
  handover_approved: 'Handover Approved',
  returned: 'Returned',
  closed: 'Closed',
  dismissed: 'Dismissed',
  owner_confirmed: "Owner: Yes It's Mine",
  finder_verified: 'Finder Verified',
  rejected: 'Rejected',
  active: 'Active',
  suspended: 'Suspended',
  not_started: 'Not Started',
};

export function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const displayLabel = label || STATUS_LABELS[key] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      {displayLabel}
    </span>
  );
}
