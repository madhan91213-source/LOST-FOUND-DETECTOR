import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FilePlus2, History, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';

export function MyReportsPage() {
  useDocumentTitle('My Reports');
  const { user } = useAuth();
  const { items, isLiveDatabase, deleteItemReport } = useAppData();
  const [filterType, setFilterType] = useState('all');
  const [statusTab, setStatusTab] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const { activeReports, pastReports } = useMemo(() => {
    const owned = items.filter((i) => i.reporterId === user?.id);
    const source =
      owned.length > 0 || isLiveDatabase || user?.id !== 'usr-101'
        ? owned
        : items.filter((i) => i.reporterId === 'usr-101');
    const typed = source.filter((i) => filterType === 'all' || i.type === filterType);
    const active = [];
    const past = [];
    typed.forEach((item) => {
      if (item.status === 'returned' || item.status === 'closed') {
        past.push(item);
      } else {
        active.push(item);
      }
    });
    return { activeReports: active, pastReports: past };
  }, [items, user, filterType, isLiveDatabase]);

  const columns = [
    {
      key: 'name',
      header: 'Item',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.imageUrl}
            alt={row.name}
            className="h-10 w-10 shrink-0 rounded-lg border border-[#E5EAF0] bg-[#F7F9FC] object-cover"
          />
          <div>
            <p className="font-semibold text-[#14243A]">{row.name}</p>
            <p className="text-xs text-[#64748B]">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <StatusBadge status={row.type} />,
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => <span className="text-xs text-[#64748B]">{row.location}</span>,
    },
    {
      key: 'dateTime',
      header: 'Date',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDate(row.dateTime)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/items/${row.id}`}
            aria-label={`View ${row.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAF0] px-2.5 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View
          </Link>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(row.id)}
            aria-label={`Remove ${row.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">My Reports</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Track all lost and found reports submitted under your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#E5EAF0] bg-white p-0.5">
            {[
              { id: 'all', label: `All (${activeReports.length + pastReports.length})` },
              { id: 'active', label: `Active (${activeReports.length})` },
              { id: 'previous', label: `Past / History (${pastReports.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusTab === tab.id ? 'bg-[#14243A] text-white' : 'text-[#64748B] hover:text-[#14243A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter my reports by type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="min-h-10 rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45]"
          >
            <option value="all">All Types</option>
            <option value="lost">Lost Reports</option>
            <option value="found">Found Reports</option>
          </select>
          <Link
            to="/dashboard/report-lost"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B875D]"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            New Report
          </Link>
        </div>
      </div>

      {statusTab !== 'previous' && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
            Active Reports ({activeReports.length})
          </h2>
          <DataTable
            caption="Active personal lost and found reports"
            columns={columns}
            rows={activeReports}
            emptyTitle="No active reports"
            emptyDescription="Submit a lost or found item report to see it tracked here."
          />
        </section>
      )}

      {(statusTab === 'previous' || (statusTab === 'all' && pastReports.length > 0)) && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
              Past / History ({pastReports.length})
            </h2>
          </div>
          <DataTable
            caption="Past and returned reports history"
            columns={columns}
            rows={pastReports}
            emptyTitle="No past reports yet"
            emptyDescription="Completed and returned items will appear here under Past / History."
          />
        </section>
      )}

      <Modal
        open={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Remove report?"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#64748B]">
          This removes the item listing from your reports and the public catalog.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => setConfirmDeleteId(null)}
            className="rounded-xl border border-[#E5EAF0] px-4 py-2 text-sm font-semibold text-[#14243A]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              deleteItemReport(confirmDeleteId);
              setConfirmDeleteId(null);
            }}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Remove Report
          </button>
        </div>
      </Modal>
    </div>
  );
}
