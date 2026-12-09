import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Palette,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { sanitizePublicItem } from '../../services/itemService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LocationMap } from '../../components/items/LocationMap';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { formatDateTime } from '../../utils/formatters';

export function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, itemsLoading } = useAppData();

  const rawItem = items.find((i) => i.id === id);
  const item = sanitizePublicItem(rawItem);

  useDocumentTitle(item ? item.name : 'Item Not Found');

  if (itemsLoading && !item) {
    return (
      <div className="mx-auto max-w-6xl py-6">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl py-12">
        <EmptyState
          title="Item report not found"
          description="This report may have been closed or removed from listings."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/dashboard"
                className="rounded-xl bg-[#14243A] px-4 py-2 text-sm font-semibold text-white"
              >
                Back to Overview
              </Link>
              <Link
                to="/explore"
                className="rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-sm font-semibold text-[#14243A]"
              >
                Explore Items
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/dashboard'))}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#14243A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <Link
          to="/explore"
          className="text-xs font-semibold text-[#0E9F6E] hover:underline"
        >
          View All Items &rarr;
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-xs">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="aspect-[16/10] w-full bg-[#F7F9FC] object-cover"
            />
          </div>

          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#14243A]">General Location Area</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Displayed within an approximate public zone to protect user privacy.
            </p>
            <div className="mt-4">
              <LocationMap coordinates={item.coordinates} label={item.location} heightClass="h-64" />
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.type} />
              <StatusBadge status={item.status} />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-[#14243A]">{item.name}</h1>

            <p className="mt-3 text-sm leading-relaxed text-[#172B45]">{item.description}</p>

            <dl className="mt-6 space-y-3 border-t border-[#E5EAF0] pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#64748B]">
                  <Tag className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Category
                </dt>
                <dd className="font-semibold text-[#14243A]">{item.category}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#64748B]">
                  <Palette className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Colour &amp; Brand
                </dt>
                <dd className="font-semibold text-[#14243A]">
                  {item.color}
                  {item.brand ? ` · ${item.brand}` : ''}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#64748B]">
                  <MapPin className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  General Location
                </dt>
                <dd className="text-right font-semibold text-[#14243A]">{item.location}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#64748B]">
                  <Calendar className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                  Reported Date
                </dt>
                <dd className="font-semibold text-[#14243A]">{formatDateTime(item.dateTime)}</dd>
              </div>
              {item.condition && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">Condition</dt>
                  <dd className="font-semibold text-[#14243A]">{item.condition}</dd>
                </div>
              )}
            </dl>

            {item.type === 'lost' && item.distinguishingFeatures && (
              <div className="mt-5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Owner-Noted Features
                </p>
                <p className="mt-1 text-sm text-[#172B45]">{item.distinguishingFeatures}</p>
              </div>
            )}

            {item.type === 'found' && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/45 p-4 text-xs text-[#0B6E4F]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Finder-submitted private distinguishing details are hidden from public view and used only during ownership verification.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
