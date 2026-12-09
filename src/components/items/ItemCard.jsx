import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function ItemCard({ item, view = 'grid' }) {
  const detailPath = `/items/${item.id}`;

  if (view === 'list') {
    return (
      <article className="group flex flex-col gap-4 rounded-2xl border border-[#E5EAF0] bg-white p-4 shadow-xs transition-all hover:border-[#0E9F6E]/40 hover:shadow-md sm:flex-row sm:items-center">
        <Link to={detailPath} className="block h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#F7F9FC] sm:h-28 sm:w-40">
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.type} />
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {item.category}
            </span>
          </div>
          <h3 className="mt-1.5 truncate text-base font-bold text-[#14243A]">
            <Link to={detailPath} className="hover:text-[#0E9F6E]">
              {item.name}
            </Link>
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
              {item.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(item.dateTime)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
          >
            View Details
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E9F6E]/40 hover:shadow-md">
      <Link to={detailPath} className="relative block aspect-[4/3] overflow-hidden bg-[#F7F9FC]">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={item.type} className="shadow-xs" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1 truncate">
            <Tag className="h-3.5 w-3.5 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
            {item.category}
          </span>
          <span className="shrink-0">{formatDate(item.dateTime)}</span>
        </div>

        <h3 className="mt-2 line-clamp-1 text-base font-bold text-[#14243A]">
          <Link to={detailPath} className="hover:text-[#0E9F6E]">
            {item.name}
          </Link>
        </h3>

        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#64748B]">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
          <span className="line-clamp-1">{item.location}</span>
        </p>

        <div className="mt-auto pt-4">
          <Link
            to={detailPath}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3.5 py-2 text-sm font-semibold text-[#14243A] transition-colors group-hover:border-[#0E9F6E] group-hover:bg-[#0E9F6E] group-hover:text-white"
          >
            Inspect Item
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
