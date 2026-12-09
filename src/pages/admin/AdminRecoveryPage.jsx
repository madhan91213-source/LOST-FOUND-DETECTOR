import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export function AdminRecoveryPage() {
  useDocumentTitle('Admin — Recovery Management');
  const { recoveries, advanceRecoveryStage } = useAppData();

  const columns = [
    {
      key: 'itemName',
      header: 'Item',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#14243A]">{row.itemName}</p>
          <p className="text-xs text-[#64748B]">{row.handoverLocation}</p>
        </div>
      ),
    },
    { key: 'claimantName', header: 'Verified Owner' },
    { key: 'finderName', header: 'Finder / Desk' },
    {
      key: 'scheduledAt',
      header: 'Handover Schedule',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDateTime(row.scheduledAt)}</span>,
    },
    {
      key: 'stage',
      header: 'Progress',
      render: (row) => (
        <StatusBadge
          status={row.currentStage === 5 ? 'returned' : 'handover_approved'}
          label={`Stage ${row.currentStage}/5`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      render: (row) =>
        row.currentStage < 5 ? (
          <button
            type="button"
            onClick={() => advanceRecoveryStage(row.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B875D]"
          >
            Mark Returned
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E9F6E]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Completed
          </span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Recovery &amp; Handover Management</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Coordinate approved handovers and confirm final return completion.
        </p>
      </div>

      <DataTable caption="Recovery coordination table" columns={columns} rows={recoveries} />
    </div>
  );
}
