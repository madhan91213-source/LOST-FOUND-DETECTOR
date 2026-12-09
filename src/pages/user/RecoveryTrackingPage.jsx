import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, FilePlus2, History, MapPin, PackageCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { RecoveryTimeline } from '../../components/dashboard/RecoveryTimeline';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { REPORT_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

function statusToStage(status) {
  switch (status) {
    case REPORT_STATUSES.MATCH_FOUND:
      return 2;
    case REPORT_STATUSES.VERIFICATION_PENDING:
    case REPORT_STATUSES.VERIFIED:
      return 3;
    case REPORT_STATUSES.HANDOVER_APPROVED:
      return 4;
    case REPORT_STATUSES.RETURNED:
    case REPORT_STATUSES.CLOSED:
      return 5;
    case REPORT_STATUSES.OPEN:
    default:
      return 1;
  }
}

function matchStatusToStage(verificationStatus) {
  switch (verificationStatus) {
    case 'owner_confirmed':
    case 'finder_verified':
    case 'pending_review':
      return 3;
    case 'verified':
      return 4;
    case 'returned':
      return 5;
    case 'not_started':
      return 2;
    default:
      return 1;
  }
}

export function RecoveryTrackingPage() {
  useDocumentTitle('Recovery Tracking');
  const { user } = useAuth();
  const { items, matches, recoveries, requestHandover, confirmMatchHandover } = useAppData();
  const [viewTab, setViewTab] = useState('active');

  const { activeCases, historyCases, totalCount } = useMemo(() => {
    const myItems = items.filter((item) => item.reporterId === user?.id);
    const recoveryByItemId = new Map(recoveries.map((r) => [r.itemId, r]));

    const mapped = myItems.map((item) => {
      const linkedRecovery = recoveryByItemId.get(item.id);
      const linkedMatch = matches.find(
        (m) =>
          m.verificationStatus !== 'dismissed' &&
          (m.lostItemId === item.id || m.foundItemId === item.id)
      );
      const matchStage = linkedMatch
        ? matchStatusToStage(linkedMatch.verificationStatus)
        : 1;
      const derivedStage = Math.max(
        statusToStage(item.status),
        linkedRecovery?.currentStage || 1,
        matchStage
      );

      return {
        id: item.id,
        itemId: item.id,
        type: item.type,
        itemName: item.name,
        imageUrl: item.imageUrl,
        status: item.status,
        location: linkedRecovery?.handoverLocation || item.location,
        scheduledAt: linkedRecovery?.scheduledAt || item.dateTime,
        currentStage: derivedStage,
        linkedMatch: linkedMatch || null,
        stageDates: linkedRecovery?.stageDates || {
          reported: item.createdAt || item.dateTime,
        },
      };
    });

    const active = mapped.filter(
      (c) => c.currentStage < 5 && c.status !== 'returned' && c.status !== 'closed'
    );
    const history = mapped.filter(
      (c) => c.currentStage === 5 || c.status === 'returned' || c.status === 'closed'
    );

    return { activeCases: active, historyCases: history, totalCount: mapped.length };
  }, [items, matches, recoveries, user?.id]);

  const renderCaseCard = (entry) => (
    <section
      key={entry.id}
      className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5EAF0] pb-4">
        <div className="flex items-start gap-3.5">
          {entry.imageUrl && (
            <img
              src={entry.imageUrl}
              alt={entry.itemName}
              className="h-14 w-14 shrink-0 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] object-cover"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-[#14243A]">
                <Link to={`/items/${entry.itemId}`} className="hover:text-[#0E9F6E]">
                  {entry.itemName}
                </Link>
              </h3>
              <StatusBadge status={entry.type} />
              <StatusBadge status={entry.status} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
                {entry.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Reported: {formatDateTime(entry.scheduledAt)}
              </span>
            </div>
          </div>
        </div>
        <span className="rounded-xl bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#14243A]">
          Stage {entry.currentStage} of 5
        </span>
      </div>

      <div className="mt-5">
        <RecoveryTimeline
          currentStage={entry.currentStage}
          stageDates={entry.stageDates}
        />
      </div>

      {entry.linkedMatch && entry.linkedMatch.verificationStatus === 'verified' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/45 px-4 py-3">
          <div className="text-xs text-[#14243A]">
            <span className="font-bold">Handover Status: </span>
            <span className={entry.linkedMatch.finderHandovered ? 'font-semibold text-[#0E9F6E]' : 'text-[#64748B]'}>
              Finder {entry.linkedMatch.finderHandovered ? '✓ Handovered' : 'Pending'}
            </span>
            <span className="mx-2 text-[#64748B]">&middot;</span>
            <span className={entry.linkedMatch.ownerHandovered ? 'font-semibold text-[#0E9F6E]' : 'text-[#64748B]'}>
              Owner {entry.linkedMatch.ownerHandovered ? '✓ Completed' : 'Pending'}
            </span>
          </div>

          {entry.type === 'found' ? (
            entry.linkedMatch.finderHandovered ? (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B6E4F]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Handovered (Waiting for Owner Confirmation)
              </span>
            ) : (
              <button
                type="button"
                onClick={() => confirmMatchHandover(entry.linkedMatch, 'finder', true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Handovered
              </button>
            )
          ) : !entry.linkedMatch.finderHandovered ? (
            entry.linkedMatch.handoverRequested ? (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B6E4F]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Handover Requested (Waiting for Finder)
              </span>
            ) : (
              <button
                type="button"
                onClick={() => requestHandover(entry.linkedMatch)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1728]"
              >
                Request Handover
              </button>
            )
          ) : entry.linkedMatch.ownerHandovered ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B6E4F]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completed
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => confirmMatchHandover(entry.linkedMatch, 'owner', true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Handovered
              </button>
              <button
                type="button"
                onClick={() => confirmMatchHandover(entry.linkedMatch, 'owner', false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Not Handovered
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Recovery Tracking</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Track the live status and 5-stage recovery progress of every lost or found item you have submitted.
          </p>
        </div>

        {totalCount > 0 && (
          <div className="inline-flex rounded-xl border border-[#E5EAF0] bg-white p-0.5">
            {[
              { id: 'all', label: `All (${totalCount})` },
              { id: 'active', label: `Active (${activeCases.length})` },
              { id: 'history', label: `Past / History (${historyCases.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewTab === tab.id ? 'bg-[#14243A] text-white' : 'text-[#64748B] hover:text-[#14243A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {totalCount === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="You haven't submitted any lost or found items yet"
          description="Once you report a lost or found belonging, its live status and 5-stage recovery timeline will appear here automatically."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/dashboard/report-lost"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                Report Lost Item
              </Link>
              <Link
                to="/dashboard/report-found"
                className="inline-flex items-center gap-2 rounded-xl border border-[#14243A] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243A] hover:bg-[#14243A] hover:text-white"
              >
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
                Report Found Item
              </Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-8">
          {viewTab !== 'history' && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
                Active Recoveries ({activeCases.length})
              </h2>
              {activeCases.length === 0 ? (
                <EmptyState
                  icon={PackageCheck}
                  title="No active recoveries"
                  description="All your submitted cases have been completed and moved to Past / History."
                />
              ) : (
                <div className="space-y-6">{activeCases.map(renderCaseCard)}</div>
              )}
            </div>
          )}

          {(viewTab === 'history' || (viewTab === 'all' && historyCases.length > 0)) && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
                  Past / History ({historyCases.length})
                </h2>
              </div>
              {historyCases.length === 0 ? (
                <EmptyState
                  icon={History}
                  title="No past recoveries yet"
                  description="Once both parties confirm handover, completed cases appear here under Past / History."
                />
              ) : (
                <div className="space-y-6">{historyCases.map(renderCaseCard)}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
