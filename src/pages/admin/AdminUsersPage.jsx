import { useMemo, useState } from 'react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function AdminUsersPage() {
  useDocumentTitle('Admin — Users');
  const { users, toggleUserStatus } = useAppData();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
    );
  }, [users, query]);

  const columns = [
    {
      key: 'fullName',
      header: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#14243A]">{row.fullName}</p>
          <p className="text-xs text-[#64748B]">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <span className="rounded-lg bg-[#F7F9FC] px-2.5 py-1 text-xs font-semibold capitalize text-[#14243A]">
          {row.role}
        </span>
      ),
    },
    { key: 'city', header: 'Region' },
    {
      key: 'joinedAt',
      header: 'Joined',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDate(row.joinedAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Moderation',
      render: (row) =>
        row.role !== 'admin' ? (
          <button
            type="button"
            onClick={() => toggleUserStatus(row.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              row.status === 'active'
                ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                : 'border border-[#A7E8CE] bg-[#DDF7EC] text-[#0B6E4F]'
            }`}
          >
            {row.status === 'active' ? 'Suspend' : 'Reactivate'}
          </button>
        ) : (
          <span className="text-xs text-[#64748B]">Protected</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">User Management</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Review community accounts and moderate access when needed.
        </p>
      </div>

      <SearchBar value={query} onChange={setQuery} placeholder="Search users by name, email, or city..." />

      <DataTable caption="Platform users" columns={columns} rows={filtered} />
    </div>
  );
}
