import { CheckCircle2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export function AdminVerificationsPage() {
  useDocumentTitle('Admin — Verification Requests');
  const { verifications, items, reviewVerification } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Verification Requests</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Compare claimant responses against confidential finder reference notes and approve or reject recovery claims.
        </p>
      </div>

      {verifications.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No verification requests yet"
          description="Verification requests appear here once claimants submit ownership answers."
        />
      ) : (
        <div className="space-y-5">
          {verifications.map((ver) => {
            const lostItem = items.find((i) => i.id === ver.lostItemId);
            const foundItem = items.find((i) => i.id === ver.foundItemId);

            return (
              <section
                key={ver.id}
                className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#14243A]">
                      Claimant: {ver.claimantName}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {lostItem?.name || 'Lost Report'} &harr; {foundItem?.name || 'Found Report'}
                      {ver.submittedAt ? ` · Submitted ${formatDateTime(ver.submittedAt)}` : ' · Awaiting claimant submission'}
                    </p>
                  </div>
                  <StatusBadge status={ver.status} />
                </div>

              <div className="mt-4 space-y-3">
                {ver.questions.map((q, idx) => (
                  <div key={q.id} className="grid gap-3 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-bold text-[#14243A]">
                        Q{idx + 1}: {q.prompt}
                      </p>
                      <p className="mt-1.5 text-sm text-[#172B45]">
                        <strong>Claimant Answer:</strong>{' '}
                        {q.claimantAnswer || <span className="italic text-[#64748B]">Not submitted yet</span>}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#A7E8CE] bg-[#DDF7EC]/40 p-3">
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#0B6E4F]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Confidential Admin Reference
                      </p>
                      <p className="mt-1 text-xs text-[#0B6E4F]">{q.adminReferenceNote}</p>
                    </div>
                  </div>
                ))}
              </div>

              {ver.status === 'pending_admin_review' && (
                <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#E5EAF0] pt-4">
                  <button
                    type="button"
                    onClick={() => reviewVerification(ver.id, false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Reject Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewVerification(ver.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Approve Ownership &amp; Handover
                  </button>
                </div>
              )}
            </section>
          );
        })}
        </div>
      )}
    </div>
  );
}
