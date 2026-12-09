import { Calendar, MapPin, PackageCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { RecoveryTimeline } from '../../components/dashboard/RecoveryTimeline';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export function RecoveryTrackingPage() {
  useDocumentTitle('Recovery Tracking');
  const { recoveries } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Recovery Tracking</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Follow every verified recovery case from initial report through approved handover and return confirmation.
        </p>
      </div>

      {recoveries.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No active recovery cases"
          description="Once an ownership verification is approved, recovery milestones appear here."
        />
      ) : (
        <div className="space-y-6">
          {recoveries.map((recovery) => (
            <section
              key={recovery.id}
              className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5EAF0] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-[#14243A]">{recovery.itemName}</h2>
                    <StatusBadge
                      status={recovery.currentStage === 5 ? 'returned' : 'handover_approved'}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
                      {recovery.handoverLocation}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Scheduled: {formatDateTime(recovery.scheduledAt)}
                    </span>
                  </div>
                </div>
                <span className="rounded-xl bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#14243A]">
                  Stage {recovery.currentStage} of 5
                </span>
              </div>

              <div className="mt-5">
                <RecoveryTimeline
                  currentStage={recovery.currentStage}
                  stageDates={recovery.stageDates}
                />
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
