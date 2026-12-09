import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ANALYTICS_SERIES } from '../../utils/demoData';

export function AdminAnalyticsPage() {
  useDocumentTitle('Admin — Analytics');
  const { items } = useAppData();

  const categoryCounts = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + 1;
    });
    return Object.entries(map).map(([category, count]) => ({ category, count }));
  }, [items]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Platform Analytics</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Recovery velocity and category distribution across sample demonstration reports.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#14243A]">Monthly Report &amp; Return Trends (Demo)</h2>
          <p className="mt-1 text-xs text-[#64748B]">Six-month sample volume across Lost, Found, and Returned items.</p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="lost" name="Lost Reports" fill="#14243A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="found" name="Found Reports" fill="#64748B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="returned" name="Returned" fill="#0E9F6E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#14243A]">Active Reports by Category</h2>
          <p className="mt-1 text-xs text-[#64748B]">Calculated dynamically from current in-app catalog records.</p>
          <div className="mt-5 h-72 w-full">
            {categoryCounts.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#E5EAF0] bg-[#F7F9FC] text-xs text-[#64748B]">
                No reports recorded yet. Category distribution will appear once items are filed.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryCounts} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                  <XAxis type="number" stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <YAxis type="category" dataKey="category" stroke="#64748B" fontSize={11} width={120} />
                  <Tooltip />
                  <Bar dataKey="count" name="Reports" fill="#0E9F6E" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
