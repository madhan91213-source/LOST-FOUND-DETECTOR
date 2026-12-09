import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [city, setCity] = useState(user?.city || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setCity(user?.city || '');
  }, [user?.id, user?.fullName, user?.city]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    updateProfile({ fullName: fullName.trim(), city: city.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Account Profile</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage your public recovery profile and account details.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14243A] text-[#0E9F6E]">
              <UserCircle className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-bold text-[#14243A]">{user?.fullName}</p>
              <p className="text-xs text-[#64748B]">{user?.email}</p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-[#E5EAF0] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Account Role</span>
              <StatusBadge status="active" label={user?.role === 'admin' ? 'Administrator' : 'Registered User'} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Member Since</span>
              <span className="font-semibold text-[#14243A]">{formatDate(user?.joinedAt)}</span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F7F9FC] p-3 text-xs text-[#64748B]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
            <span>Your email and private details are never shown on public item cards.</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-lg font-bold text-[#14243A]">Personal Details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                City / Region
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., New York, NY"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-email" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={user?.email || ''}
              className="min-h-11 w-full rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3.5 text-sm text-[#64748B]"
            />
          </div>

          {saved && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] px-4 py-2.5 text-xs font-semibold text-[#0B6E4F]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Profile updated successfully.
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
