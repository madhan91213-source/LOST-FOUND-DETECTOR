import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  FilePlus2,
  FolderSearch,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { NotificationCard } from '../../components/dashboard/NotificationCard';
import { formatDate } from '../../utils/formatters';

export function UserOverviewPage() {
  useDocumentTitle('Dashboard Overview');
  const { user } = useAuth();
  const { items, matches, recoveries, notifications, isLiveDatabase, markNotificationRead } = useAppData();

  const myReports = items.filter((item) => item.reporterId === user?.id);
  const displayReports = myReports;
  const statsSource = isLiveDatabase ? myReports : items;

  const totalLost = statsSource.filter((i) => i.type === 'lost').length;
  const totalFound = statsSource.filter((i) => i.type === 'found').length;
  const returnedItemIds = new Set(
    items
      .filter((i) => i.status === 'returned' || i.status === 'closed')
      .map((i) => i.id)
  );
  matches.forEach((m) => {
    if (m.verificationStatus === 'returned') {
      if (m.lostItemId) returnedItemIds.add(m.lostItemId);
      if (m.foundItemId) returnedItemIds.add(m.foundItemId);
    }
  });

  const activeMatches = matches.filter(
    (m) =>
      m.verificationStatus !== 'dismissed' &&
      m.verificationStatus !== 'returned' &&
      !returnedItemIds.has(m.lostItemId) &&
      !returnedItemIds.has(m.foundItemId)
  ).length;
  const recoveredCount = Math.max(
    recoveries.filter((r) => r.currentStage === 5).length,
    myReports.filter((i) => i.status === 'returned' || i.status === 'closed').length
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Monitor your reports, review demonstration match alerts, and track item recovery.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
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
      </div>

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Lost Reports"
          value={totalLost}
          subtitle="Active platform lost filings"
          icon={FolderSearch}
          accent="amber"
        />
        <StatCard
          title="Total Found Reports"
          value={totalFound}
          subtitle="Active platform found filings"
          icon={PackageCheck}
          accent="emerald"
        />
        <StatCard
          title="Potential Matches"
          value={activeMatches}
          subtitle="Demonstration AI pairs"
          icon={Sparkles}
          accent="sky"
        />
        <StatCard
          title="Recovered Items"
          value={recoveredCount}
          subtitle="Confirmed safe handovers"
          icon={CheckCircle2}
          accent="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Reports */}
        <section className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#14243A]">Recent Reports</h2>
            <Link to="/dashboard/my-reports" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E9F6E] hover:underline">
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#E5EAF0]">
            {displayReports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E5EAF0] bg-[#F7F9FC] p-6 text-center">
                <p className="text-sm font-semibold text-[#14243A]">No personal reports yet</p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Submit a lost or found item report to start automated multi-agent matching.
                </p>
              </div>
            ) : (
              displayReports.slice(0, 4).map((report) => (
                <div key={report.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <img
                      src={report.imageUrl}
                      alt={report.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/items/${report.id}`}
                        className="block truncate text-sm font-bold text-[#14243A] hover:text-[#0E9F6E]"
                      >
                        {report.name}
                      </Link>
                      <p className="truncate text-xs text-[#64748B]">
                        {report.location} &middot; {formatDate(report.dateTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={report.type} />
                    <StatusBadge status={report.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quick Actions & Match Alerts */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#14243A]">Quick Actions</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <Link
                to="/dashboard/matches"
                className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Review Potential Matches
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard/recovery"
                className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
              >
                <span className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Track Active Recoveries
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/explore"
                className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
              >
                <span className="flex items-center gap-2.5">
                  <FolderSearch className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Browse Public Listings
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Activity / Match Alerts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#0E9F6E]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#14243A]">Recent Activity &amp; Match Alerts</h2>
          </div>
          <Link to="/dashboard/notifications" className="text-xs font-semibold text-[#0E9F6E] hover:underline">
            All Notifications &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {notifications.slice(0, 3).map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={markNotificationRead}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
