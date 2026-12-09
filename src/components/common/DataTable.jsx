import { EmptyState } from './EmptyState';

export function DataTable({
  caption,
  columns,
  rows,
  rowKey = (row) => row.id,
  emptyTitle = 'No records available',
  emptyDescription = 'Matching records will appear here once created.',
}) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          {caption && <caption className="visually-hidden">{caption}</caption>}
          <thead className="border-b border-[#E5EAF0] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`px-5 py-3.5 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition-colors hover:bg-[#F7F9FC]/70">
                {columns.map((col) => (
                  <td key={col.key} className={`px-5 py-4 align-middle text-[#172B45] ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
