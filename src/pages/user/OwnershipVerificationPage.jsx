import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { VerificationForm } from '../../components/verification/VerificationForm';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

export function OwnershipVerificationPage() {
  useDocumentTitle('Ownership Verification');
  const { id } = useParams();
  const { verifications, items, matches, itemsLoading, submitVerificationAnswers } = useAppData();

  const verification = id
    ? verifications.find((v) => v.id === id)
    : verifications[0];

  if (itemsLoading && !verification) {
    return <LoadingSkeleton count={3} />;
  }

  if (!verification) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No verification session found"
        description="Select a potential match first to start ownership verification."
        action={
          <Link to="/dashboard/matches" className="rounded-xl bg-[#14243A] px-4 py-2 text-sm font-semibold text-white">
            View Potential Matches
          </Link>
        }
      />
    );
  }

  const lostItem = items.find((i) => i.id === verification.lostItemId);
  const foundItem = items.find((i) => i.id === verification.foundItemId);
  const match = matches.find((m) => m.id === verification.matchId);

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/matches"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#14243A]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Potential Matches
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Ownership Verification</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Answer confidential verification prompts to confirm rightful ownership before handover approval.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={verification.status} />
          <StatusBadge
            status={verification.adminReviewState === 'approved' ? 'approved' : 'pending_review'}
            label={`Admin Review: ${verification.adminReviewState.replace(/_/g, ' ')}`}
          />
        </div>
      </div>

      {/* Match summary */}
      <div className="grid gap-4 rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs sm:grid-cols-2">
        {lostItem && (
          <div className="flex items-center gap-3.5 rounded-xl bg-[#F7F9FC] p-3.5">
            <img
              src={lostItem.imageUrl}
              alt={lostItem.name}
              className="h-16 w-16 rounded-lg border border-[#E5EAF0] bg-white object-cover"
            />
            <div>
              <StatusBadge status="lost" />
              <p className="mt-1 text-sm font-bold text-[#14243A]">{lostItem.name}</p>
              <p className="text-xs text-[#64748B]">{lostItem.location}</p>
            </div>
          </div>
        )}
        {foundItem && (
          <div className="flex items-center gap-3.5 rounded-xl bg-[#F7F9FC] p-3.5">
            <img
              src={foundItem.imageUrl}
              alt={foundItem.name}
              className="h-16 w-16 rounded-lg border border-[#E5EAF0] bg-white object-cover"
            />
            <div>
              <StatusBadge status="found" />
              <p className="mt-1 text-sm font-bold text-[#14243A]">{foundItem.name}</p>
              <p className="text-xs text-[#64748B]">
                {foundItem.location}
                {match
                  ? ` · ${match.overallConfidence}% ${match.isLiveAgentMatch ? 'live match confidence' : 'demo confidence'}`
                  : ''}
              </p>
            </div>
          </div>
        )}
      </div>

      <VerificationForm
        verification={verification}
        onSubmit={submitVerificationAnswers}
      />
    </div>
  );
}
