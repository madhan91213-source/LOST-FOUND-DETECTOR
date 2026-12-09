import { Search, X } from 'lucide-react';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search by item name, brand, colour, or location...',
  label = 'Search items',
  className = '',
}) {
  return (
    <search className={`relative block w-full ${className}`}>
      <label htmlFor="item-search-input" className="visually-hidden">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        id="item-search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white py-2.5 pr-10 pl-10 text-sm text-[#172B45] placeholder:text-[#64748B] transition-colors focus:border-[#0E9F6E] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#14243A]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </search>
  );
}
