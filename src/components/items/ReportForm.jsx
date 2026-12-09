import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LocateFixed, Lock, MapPin, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { DEFAULT_MAP_CENTER, ITEM_CATEGORIES, ITEM_CONDITIONS } from '../../utils/constants';
import { validateItemReport } from '../../utils/validators';
import { uploadItemImage } from '../../services/storageService';
import { reverseGeocodeCoords, searchLocationCoords } from '../../services/geocodingService';
import { ImageUploader } from '../../components/items/ImageUploader';
import { LocationMap } from '../../components/items/LocationMap';

const CATEGORY_DEFAULT_IMAGES = {
  Electronics: '/images/items/laptop.svg',
  'Bags & Luggage': '/images/items/backpack.svg',
  'Wallets & IDs': '/images/items/wallet.svg',
  'Keys & Access Cards': '/images/items/keys.svg',
  'Jewelry & Watches': '/images/items/watch.svg',
  Documents: '/images/items/passport.svg',
};

export function ReportForm({ type = 'lost' }) {
  const isLost = type === 'lost';
  const { user } = useAuth();
  const { addReport } = useAppData();

  const [values, setValues] = useState({
    name: '',
    category: '',
    description: '',
    color: '',
    brand: '',
    dateTime: '',
    location: '',
    distinguishingFeatures: '',
    condition: 'Good',
    privateDetails: '',
    coordinates: DEFAULT_MAP_CENTER,
  });
  const [uploadedImage, setUploadedImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState('');

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleUseCurrentLocation = () => {
    setLocationHint('');
    if (!navigator.geolocation) {
      setLocationHint('Geolocation is not supported by your browser. Click the map to place a pin.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = [
          Number(position.coords.latitude.toFixed(5)),
          Number(position.coords.longitude.toFixed(5)),
        ];
        handleChange('coordinates', coords);

        try {
          const areaLabel = await reverseGeocodeCoords(coords[0], coords[1]);
          handleChange('location', areaLabel);
          setLocationHint(`Current GPS area pinned: ${areaLabel}`);
        } catch {
          handleChange('location', `Near ${coords[0].toFixed(3)}, ${coords[1].toFixed(3)}`);
          setLocationHint('GPS coordinates pinned on map. You can refine the landmark name above.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setLocationHint('Location permission denied. Click anywhere on the map or type the area manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePinLocationOnMap = async () => {
    if (!values.location.trim()) {
      setLocationHint('Enter a landmark or neighborhood first to search on the map.');
      return;
    }
    setLocating(true);
    setLocationHint('');
    try {
      const match = await searchLocationCoords(values.location);
      if (match) {
        handleChange('coordinates', match.coordinates);
        setLocationHint(`Map centered on: ${match.label}`);
      } else {
        setLocationHint('No matching place found. Try a broader city or click directly on the map.');
      }
    } catch {
      setLocationHint('Map lookup unavailable right now. You can click directly on the map.');
    } finally {
      setLocating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validateItemReport(values, type);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const fieldIdMap = {
        name: 'report-name',
        category: 'report-category',
        color: 'report-color',
        dateTime: 'report-datetime',
        location: 'report-location',
        description: 'report-description',
        distinguishingFeatures: 'report-features',
        condition: 'report-condition',
        privateDetails: 'report-private',
      };
      const firstKey = Object.keys(validationErrors)[0];
      const el = document.getElementById(fieldIdMap[firstKey]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const fallbackImg = CATEGORY_DEFAULT_IMAGES[values.category] || '/images/items/camera.svg';
      const resolvedImageUrl = uploadedImage
        ? await uploadItemImage({
            file: uploadedImage.file,
            previewUrl: uploadedImage.previewUrl,
            userId: user?.id,
          })
        : fallbackImg;

      const result = await addReport(
        {
          type,
          name: values.name.trim(),
          category: values.category,
          description: values.description.trim(),
          color: values.color.trim(),
          brand: values.brand.trim() || undefined,
          dateTime: new Date(values.dateTime).toISOString(),
          location: values.location.trim(),
          coordinates: values.coordinates,
          imageUrl: resolvedImageUrl || fallbackImg,
          ...(isLost
            ? { distinguishingFeatures: values.distinguishingFeatures.trim() }
            : {
                condition: values.condition,
                privateDetails: values.privateDetails.trim(),
              }),
        },
        user
      );

      setSubmissionResult(result);
      setErrors({});
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionResult) {
    const { report: createdReport, discoveredMatches } = submissionResult;
    const topMatch = discoveredMatches?.[0];

    return (
      <div role="status" className="rounded-2xl border border-[#A7E8CE] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDF7EC] text-[#0E9F6E]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-[#14243A]">
          {isLost ? 'Lost Item Report Submitted' : 'Found Item Report Submitted'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
          &ldquo;{createdReport.name}&rdquo; is now listed in your reports and public search.
          {!isLost && ' Your private distinguishing details remain confidential and hidden from public view.'}
        </p>

        {topMatch ? (
          <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[#0E9F6E]/40 bg-[#DDF7EC]/30 p-5 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B6E4F]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Multi-Agent Investigation Found {discoveredMatches.length} Potential Match
              {discoveredMatches.length > 1 ? 'es' : ''} ({topMatch.match.overallConfidence}% Top Confidence)
            </div>
            <p className="mt-1.5 text-xs text-[#172B45]">{topMatch.match.aiSummary}</p>
            <ul className="mt-3 space-y-1 text-[11px] text-[#64748B]">
              {topMatch.match.agentTrace?.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            <div className="mt-4">
              <Link
                to="/dashboard/matches"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1728]"
              >
                Inspect Potential Matches &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5 text-xs text-[#64748B]">
            Our 4 investigation agents scanned all active listings and found no immediate match yet. We will alert you automatically when a matching report arrives.
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/items/${createdReport.id}`}
            className="rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
          >
            View Public Listing
          </Link>
          <Link
            to="/dashboard/my-reports"
            className="rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-5 py-2.5 text-sm font-semibold text-[#14243A]"
          >
            Go to My Reports
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs sm:p-8">
      {!isLost && (
        <div className="flex items-start gap-3 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/40 p-4 text-xs text-[#0B6E4F]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Privacy Guarantee:</strong> Private distinguishing details you enter below are strictly excluded from public listings and used solely to verify rightful ownership.
          </span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="report-name" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            Item Name <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="report-name"
            type="text"
            required
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            aria-invalid={Boolean(errors.name)}
            placeholder={isLost ? 'e.g., Navy Canvas Commuter Backpack' : 'e.g., Black Wireless Headphones'}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
          {errors.name && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="report-category" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            Category <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <select
            id="report-category"
            required
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            aria-invalid={Boolean(errors.category)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          >
            <option value="">Select category...</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.category}</p>}
        </div>

        <div>
          <label htmlFor="report-color" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            Primary Colour <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="report-color"
            type="text"
            required
            value={values.color}
            onChange={(e) => handleChange('color', e.target.value)}
            aria-invalid={Boolean(errors.color)}
            placeholder="e.g., Navy Blue, Matte Black, Silver"
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
          {errors.color && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.color}</p>}
        </div>

        <div>
          <label htmlFor="report-brand" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            Brand <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
          </label>
          <input
            id="report-brand"
            type="text"
            value={values.brand}
            onChange={(e) => handleChange('brand', e.target.value)}
            placeholder="e.g., Apple, Sony, Bellroy"
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="report-datetime" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            {isLost ? 'Lost Date & Time' : 'Found Date & Time'} <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="report-datetime"
            type="datetime-local"
            required
            value={values.dateTime}
            onChange={(e) => handleChange('dateTime', e.target.value)}
            aria-invalid={Boolean(errors.dateTime)}
            className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
          {errors.dateTime && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.dateTime}</p>}
        </div>

        <div>
          <label htmlFor="report-location" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            {isLost ? 'Lost Location' : 'Found Location'} <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="report-location"
                type="text"
                required
                value={values.location}
                onChange={(e) => handleChange('location', e.target.value)}
                aria-invalid={Boolean(errors.location)}
                placeholder="General landmark, transit hub, or neighborhood"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] pr-3.5 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handlePinLocationOnMap}
              disabled={locating}
              title="Find entered location on map"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E] disabled:opacity-60"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Find on Map</span>
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7E8CE] bg-[#DDF7EC]/60 px-3 py-1.5 text-xs font-semibold text-[#0B6E4F] transition-colors hover:bg-[#DDF7EC] disabled:opacity-60"
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              {locating ? 'Detecting location...' : 'Use My Current Location'}
            </button>
            {locationHint && (
              <span role="status" className="text-[11px] text-[#64748B]">
                {locationHint}
              </span>
            )}
          </div>
          {errors.location && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.location}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="report-description" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
          Detailed Description <span className="text-rose-600" aria-hidden="true">*</span>
        </label>
        <textarea
          id="report-description"
          rows={3}
          required
          value={values.description}
          onChange={(e) => handleChange('description', e.target.value)}
          aria-invalid={Boolean(errors.description)}
          placeholder="Describe size, material, case/sleeve, and surrounding context..."
          className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
        />
        {errors.description && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>}
      </div>

      {isLost ? (
        <div>
          <label htmlFor="report-features" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
            Distinguishing Features <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <textarea
            id="report-features"
            rows={2}
            required
            value={values.distinguishingFeatures}
            onChange={(e) => handleChange('distinguishingFeatures', e.target.value)}
            aria-invalid={Boolean(errors.distinguishingFeatures)}
            placeholder="Scratches, stickers, engravings, or unique attachments..."
            className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
          />
          {errors.distinguishingFeatures && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.distinguishingFeatures}
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="report-condition" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Item Condition <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <select
              id="report-condition"
              required
              value={values.condition}
              onChange={(e) => handleChange('condition', e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
            >
              {ITEM_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-private" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Private Distinguishing Details <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <textarea
              id="report-private"
              rows={2}
              required
              value={values.privateDetails}
              onChange={(e) => handleChange('privateDetails', e.target.value)}
              aria-invalid={Boolean(errors.privateDetails)}
              placeholder="Contents inside bag, last 4 digits of serial, hidden initials (never shown publicly)"
              className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
            />
            {errors.privateDetails && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {errors.privateDetails}
              </p>
            )}
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold text-[#14243A]">Approximate Map Pin (OpenStreetMap)</p>
        <LocationMap
          coordinates={values.coordinates}
          interactive
          onSelectCoordinates={async (coords) => {
            handleChange('coordinates', coords);
            if (!values.location.trim()) {
              try {
                const area = await reverseGeocodeCoords(coords[0], coords[1]);
                handleChange('location', area);
                setLocationHint(`Pinned area: ${area}`);
              } catch {
                // Keep manual location optional if reverse lookup fails
              }
            }
          }}
          heightClass="h-56"
        />
      </div>

      <ImageUploader value={uploadedImage} onChange={setUploadedImage} />

      {Object.keys(errors).length > 0 && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Please check the highlighted required fields above: {Object.values(errors).join(' ')}
        </div>
      )}

      {submitError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {submitError}
        </div>
      )}

      <div className="flex justify-end border-t border-[#E5EAF0] pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0E9F6E] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B875D] disabled:opacity-60"
        >
          {submitting
            ? 'Investigating & Publishing...'
            : isLost
            ? 'Submit Lost Item Report'
            : 'Submit Found Item Report'}
        </button>
      </div>
    </form>
  );
}
