import { LayoutGrid, List, Map as MapIcon, RotateCcw } from 'lucide-react';
import { ITEM_CATEGORIES } from '../../utils/constants';

export function FilterPanel({
  filters,
  onChange,
  onReset,
  hasActiveFilters = false,
  view,
  onViewChange,
  totalCount,
}) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="rounded-2xl border border-[#E5EAF0] bg-white p-4 shadow-xs sm:p-5">
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-type" className="mb-1.5 block text-xs font-semibold text-[#64748B]">
            Report Type
          </label>
          <select
            id="filter-type"
            value={filters.type}
            onChange={(e) => update('type', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          >
            <option value="all">All Lost &amp; Found</option>
            <option value="lost">Lost Items</option>
            <option value="found">Found Items</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="mb-1.5 block text-xs font-semibold text-[#64748B]">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => update('category', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-location" className="mb-1.5 block text-xs font-semibold text-[#64748B]">
            Location
          </label>
          <input
            id="filter-location"
            type="text"
            value={filters.location}
            onChange={(e) => update('location', e.target.value)}
            placeholder="City, station, park..."
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45] placeholder:text-[#64748B] focus:border-[#0E9F6E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-date" className="mb-1.5 block text-xs font-semibold text-[#64748B]">
            Reported On or After
          </label>
          <input
            id="filter-date"
            type="date"
            value={filters.date}
            onChange={(e) => update('date', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-sort" className="mb-1.5 block text-xs font-semibold text-[#64748B]">
            Sort Order
          </label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => update('sort', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF0] pt-3.5">
        <p className="text-sm text-[#64748B]">
          Showing <span className="font-semibold text-[#14243A]">{totalCount}</span> public{' '}
          {totalCount === 1 ? 'listing' : 'listings'}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              hasActiveFilters
                ? 'border-[#14243A] bg-[#14243A] text-white hover:bg-[#0B1728]'
                : 'border-[#E5EAF0] text-[#64748B] hover:bg-[#F7F9FC] hover:text-[#14243A]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All Filters
          </button>

          <div className="inline-flex rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-0.5" role="group" aria-label="View layout">
            <button
              type="button"
              onClick={() => onViewChange('grid')}
              aria-pressed={view === 'grid'}
              aria-label="Grid view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === 'grid'
                  ? 'bg-white text-[#14243A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14243A]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onViewChange('list')}
              aria-pressed={view === 'list'}
              aria-label="List view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === 'list'
                  ? 'bg-white text-[#14243A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14243A]'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onViewChange('map')}
              aria-pressed={view === 'map'}
              aria-label="Map view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === 'map'
                  ? 'bg-white text-[#14243A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14243A]'
              }`}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
