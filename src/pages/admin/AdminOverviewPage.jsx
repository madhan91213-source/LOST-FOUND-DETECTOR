import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  FileSearch,
  PackageCheck,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { formatDate } from '../../utils/formatters';

export function AdminOverviewPage() {
  useDocumentTitle('Admin Overview');
  const { items, matches, verifications, recoveries, users } = useAppData();

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const pendingVerifications = verifications.filter(
    (v) => v.status === 'pending_admin_review'
  ).length;
  const returnedCount = recoveries.filter((r) => r.currentStage === 5).length;

  const recentColumns = [
    {
      key: 'name',
      header: 'Item',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#14243A]">{row.name}</p>
          <p className="text-xs text-[#64748B]">{row.category}</p>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <StatusBadge status={row.type} /> },
    { key: 'reporterName', header: 'Reporter' },
    {
      key: 'dateTime',
      header: 'Date',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDate(row.dateTime)}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Administrator Overview</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Monitor public reports, review ownership verifications, and oversee item recoveries.
          </p>
        </div>
        <Link
          to="/admin/verifications"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          Review Pending Verifications ({pendingVerifications})
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={users.length} icon={Users} accent="navy" />
        <StatCard title="Total Reports" value={items.length} icon={ClipboardList} accent="emerald" />
        <StatCard title="Lost Items" value={lostCount} icon={FileSearch} accent="amber" />
        <StatCard title="Found Items" value={foundCount} icon={PackageCheck} accent="emerald" />
        <StatCard title="Potential Matches" value={matches.length} icon={Sparkles} accent="sky" />
        <StatCard
          title="Pending Verification"
          value={pendingVerifications}
          icon={ShieldAlert}
          accent="amber"
        />
        <StatCard
          title="Returned Items"
          value={returnedCount}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#14243A]">Latest Submitted Reports</h2>
          <Link to="/admin/reports" className="text-xs font-semibold text-[#0E9F6E] hover:underline">
            Manage All Reports &rarr;
          </Link>
        </div>
        <DataTable caption="Latest reports" columns={recentColumns} rows={items.slice(0, 5)} />
      </section>
    </div>
  );
}
