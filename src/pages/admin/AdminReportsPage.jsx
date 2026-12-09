import { useMemo, useState } from 'react';
import { Eye, Lock } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { REPORT_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export function AdminReportsPage({ defaultType = 'all', heading = 'All Reports' }) {
  useDocumentTitle(`Admin — ${heading}`);
  const { items, updateItemStatus } = useAppData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (defaultType !== 'all' && item.type !== defaultType) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.location} ${item.reporterName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, defaultType, statusFilter, query]);

  const columns = [
    {
      key: 'name',
      header: 'Item',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.imageUrl}
            alt={row.name}
            className="h-10 w-10 rounded-lg border border-[#E5EAF0] bg-[#F7F9FC] object-cover"
          />
          <div>
            <p className="font-semibold text-[#14243A]">{row.name}</p>
            <p className="text-xs text-[#64748B]">{row.category}</p>
          </div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <StatusBadge status={row.type} /> },
    { key: 'reporterName', header: 'Reporter' },
    {
      key: 'location',
      header: 'Location',
      render: (row) => <span className="text-xs text-[#64748B]">{row.location}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <select
          aria-label={`Change status for ${row.name}`}
          value={row.status}
          onChange={(e) => updateItemStatus(row.id, e.target.value)}
          className="rounded-lg border border-[#E5EAF0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14243A]"
        >
          {Object.values(REPORT_STATUSES).map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Inspect',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedItem(row)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAF0] px-2.5 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">{heading}</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage report statuses and inspect confidential verification details reserved for administrators.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Filter by item name, reporter, or location..."
          className="flex-1"
        />
        <select
          aria-label="Filter reports by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-11 rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172B45]"
        >
          <option value="all">All Statuses</option>
          {Object.values(REPORT_STATUSES).map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      <DataTable caption={`${heading} management table`} columns={columns} rows={filteredRows} />

      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem ? selectedItem.name : 'Report Details'}
        maxWidth="max-w-xl"
      >
        {selectedItem && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selectedItem.type} />
              <StatusBadge status={selectedItem.status} />
            </div>
            <p className="text-[#172B45]">{selectedItem.description}</p>
            <div className="grid gap-2 rounded-xl bg-[#F7F9FC] p-4 text-xs">
              <p><strong>Reporter:</strong> {selectedItem.reporterName}</p>
              <p><strong>Location:</strong> {selectedItem.location}</p>
              <p><strong>Date:</strong> {formatDateTime(selectedItem.dateTime)}</p>
              <p><strong>Colour / Brand:</strong> {selectedItem.color} {selectedItem.brand ? `· ${selectedItem.brand}` : ''}</p>
            </div>
            {selectedItem.privateDetails && (
              <div className="rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/40 p-4 text-xs text-[#0B6E4F]">
                <p className="flex items-center gap-1.5 font-bold">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin-Only Private Distinguishing Details
                </p>
                <p className="mt-1">{selectedItem.privateDetails}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
