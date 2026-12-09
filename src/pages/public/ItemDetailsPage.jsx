import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Palette,
  PlusCircle,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { sanitizePublicItem } from '../../services/itemService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LocationMap } from '../../components/items/LocationMap';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { formatDateTime } from '../../utils/formatters';

export function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, itemsLoading, addNotification } = useAppData();
  const { isAuthenticated } = useAuth();
  const [contactOpen, setContactOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messageError, setMessageError] = useState('');
  const [sentConfirmation, setSentConfirmation] = useState(false);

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

  const similarActionRoute =
    item.type === 'lost' ? '/dashboard/report-found' : '/dashboard/report-lost';
  const similarActionLabel =
    item.type === 'lost' ? 'I Found a Similar Item' : 'I Lost a Similar Item';

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!messageText.trim() || messageText.trim().length < 10) {
      setMessageError('Please include at least 10 characters explaining how this item relates to you.');
      return;
    }
    setMessageError('');
    addNotification({
      type: 'recovery_update',
      title: `Platform Inquiry Logged: ${item.name}`,
      message:
        'Your moderated message has been queued for platform-mediated contact once verification checks align.',
      actionUrl: `/items/${item.id}`,
    });
    setSentConfirmation(true);
    setMessageText('');
  };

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

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSentConfirmation(false);
                  setContactOpen(true);
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D]"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Contact via Platform
              </button>

              <Link
                to={similarActionRoute}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#14243A] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243A] transition-colors hover:bg-[#14243A] hover:text-white"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                {similarActionLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Platform Message: ${item.name}`}
      >
        {!isAuthenticated ? (
          <div className="space-y-4">
            <p className="text-sm text-[#64748B]">
              To prevent spam and protect reporter identities, please sign in before initiating a moderated recovery inquiry.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="rounded-xl border border-[#E5EAF0] px-4 py-2 text-sm font-semibold text-[#64748B]"
              >
                Cancel
              </button>
              <Link
                to="/login"
                className="rounded-xl bg-[#0E9F6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                Sign In to Continue
              </Link>
            </div>
          </div>
        ) : sentConfirmation ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DDF7EC] text-[#0E9F6E]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[#14243A]">Inquiry logged safely</p>
            <p className="text-xs text-[#64748B]">
              Direct contact details remain hidden. You will receive a notification once ownership verification or administrator review progresses.
            </p>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="rounded-xl bg-[#14243A] px-5 py-2 text-sm font-semibold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <p className="text-xs leading-relaxed text-[#64748B]">
              Send a brief note describing why you believe this report matches your item. Do not include sensitive identity numbers in initial messages.
            </p>
            <div>
              <label htmlFor="contact-msg" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                Your Message
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                autoFocus
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  if (messageError) setMessageError('');
                }}
                placeholder="Example: I lost a matching navy Peak Design backpack near Grand Central at 6:15 PM..."
                className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
              {messageError && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {messageError}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="rounded-xl border border-[#E5EAF0] px-4 py-2 text-sm font-semibold text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0E9F6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                Send Platform Inquiry
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
