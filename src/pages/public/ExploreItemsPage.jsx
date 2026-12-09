import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { filterAndSortItems, sanitizePublicItem } from '../../services/itemService';
import { useDebounce } from '../../hooks/useDebounce';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterPanel } from '../../components/items/FilterPanel';
import { ItemCard } from '../../components/items/ItemCard';
import { ItemsClusterMap } from '../../components/items/ItemsClusterMap';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

export function ExploreItemsPage() {
  useDocumentTitle('Explore Public Items');
  const { user } = useAuth();
  const { items } = useAppData();
  const [searchParams] = useSearchParams();

  const urlType = searchParams.get('type') || 'all';

  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: urlType,
    category: 'all',
    location: '',
    date: '',
    sort: 'latest',
  });

  useEffect(() => {
    setFilters((prev) => (prev.type === urlType ? prev : { ...prev, type: urlType }));
  }, [urlType]);

  const debouncedQuery = useDebounce(query, 200);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 180);
    return () => clearTimeout(timer);
  }, []);

  const filteredItems = useMemo(() => {
    const uid = user?.id;
    const communityItems = items
      .filter(
        (item) =>
          item.status !== 'returned' &&
          item.status !== 'closed' &&
          (!uid || item.reporterId !== uid)
      )
      .map(sanitizePublicItem);
    return filterAndSortItems(communityItems, {
      ...filters,
      query: debouncedQuery,
    });
  }, [items, user, filters, debouncedQuery]);

  const handleReset = () => {
    setQuery('');
    setFilters({
      type: 'all',
      category: 'all',
      location: '',
      date: '',
      sort: 'latest',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Explore Items</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Search active lost and found reports across locations. Private verification details remain protected.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/dashboard/report-lost"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report Lost
          </Link>
          <Link
            to="/dashboard/report-found"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
          >
            Report Found
          </Link>
        </div>
      </div>

      <div className="mt-7 space-y-4">
        <SearchBar value={query} onChange={setQuery} />
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          view={view}
          onViewChange={setView}
          totalCount={filteredItems.length}
        />
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSkeleton count={6} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title="No matching reports found"
            description="No public lost or found listings match your current search filters. Try broadening your location or category."
            action={
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-[#14243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B1728]"
              >
                Clear All Filters
              </button>
            }
          />
        ) : view === 'map' ? (
          <ItemsClusterMap items={filteredItems} />
        ) : view === 'grid' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} view="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} view="list" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
