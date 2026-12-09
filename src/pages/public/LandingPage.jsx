import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { sanitizePublicItem } from '../../services/itemService';
import { ItemCard } from '../../components/items/ItemCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Report Lost or Found',
    description:
      'Submit item details, general location, and photographs. Keep confidential proof details private for found items.',
    icon: FileSearch,
  },
  {
    step: '02',
    title: 'Intelligent Matching',
    description:
      'Candidate pairs are scored across visual cues, descriptions, location proximity, and reporting timeframe.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Verify Ownership',
    description:
      'Claimants answer confidential verification questions reviewed by administrators before any contact occurs.',
    icon: Lock,
  },
  {
    step: '04',
    title: 'Coordinate Safe Return',
    description:
      'Once approved, follow the 5-stage recovery tracker to arrange a verified, safe item handover.',
    icon: CheckCircle2,
  },
];

const WHY_CHOOSE_US = [
  {
    title: 'Privacy-First Listings',
    description:
      'Private distinguishing details and personal contact info are never exposed in public search results.',
    icon: ShieldCheck,
  },
  {
    title: 'Built for the Public',
    description:
      'Open to cities, transit hubs, airports, parks, and neighborhoods—not restricted to a single institution.',
    icon: Users,
  },
  {
    title: 'Location-Aware Discovery',
    description:
      'OpenStreetMap integration highlights approximate recovery zones while protecting exact private addresses.',
    icon: MapPin,
  },
  {
    title: 'AI-Ready Architecture',
    description:
      'Engineered for seamless integration with Gemini Vision, image embeddings, and specialized matching agents.',
    icon: Sparkles,
  },
];

export function LandingPage() {
  useDocumentTitle('Public AI-Powered Item Recovery');
  const { isAuthenticated, user } = useAuth();
  const { items } = useAppData();

  const recentlyFound = isAuthenticated
    ? items
        .filter(
          (item) =>
            item.type === 'found' &&
            item.status !== 'returned' &&
            item.status !== 'closed' &&
            (!user?.id || item.reporterId !== user.id)
        )
        .slice(0, 3)
        .map(sanitizePublicItem)
    : [];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E5EAF0] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7E8CE] bg-[#DDF7EC] px-3.5 py-1 text-xs font-semibold text-[#0B6E4F]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Public AI-Ready Lost &amp; Found Platform
            </span>
            <h1 className="mt-5 font-[var(--font-display)] text-4xl font-extrabold tracking-tight text-[#14243A] sm:text-5xl">
              Lost Something? Let&apos;s Find It Together.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
              An intelligent platform that connects lost belongings with the people who find them.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/dashboard/report-lost"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0E9F6E] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0B875D]"
              >
                Report Lost Item
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard/report-found"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#14243A] bg-white px-6 py-3 text-sm font-semibold text-[#14243A] transition-colors hover:bg-[#14243A] hover:text-white"
              >
                Report Found Item
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                Verified member access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                Confidential ownership checks
              </span>
              <Link
                to={isAuthenticated ? '/explore' : '/login'}
                className="font-semibold text-[#14243A] underline-offset-4 hover:text-[#0E9F6E] hover:underline"
              >
                {isAuthenticated ? 'Browse active listings →' : 'Sign in to explore items →'}
              </Link>
            </div>
          </motion.div>

          {/* Hero Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-[#E5EAF0] bg-[#F7F9FC] p-5 shadow-sm sm:p-7">
              <svg
                role="img"
                aria-label="Illustration of Lost and Found Detective matching a reported lost backpack with a found item"
                viewBox="0 0 540 360"
                className="h-auto w-full"
                fill="none"
              >
                <rect width="540" height="360" rx="20" fill="#FFFFFF" />
                {/* Subtle Grid */}
                <path d="M0 90H540M0 180H540M0 270H540M135 0V360M270 0V360M405 0V360" stroke="#F1F5F9" strokeWidth="1.5" />

                {/* Left Card: Lost Report */}
                <rect x="28" y="46" width="200" height="148" rx="16" fill="#F7F9FC" stroke="#E5EAF0" strokeWidth="2" />
                <rect x="44" y="64" width="62" height="22" rx="11" fill="#FEF3C7" />
                <text x="58" y="79" fill="#92400E" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">LOST</text>
                <rect x="44" y="100" width="150" height="12" rx="6" fill="#14243A" />
                <rect x="44" y="122" width="120" height="9" rx="4.5" fill="#94A3B8" />
                <rect x="44" y="142" width="160" height="32" rx="8" fill="#FFFFFF" stroke="#E5EAF0" />
                <circle cx="62" cy="158" r="7" fill="#0E9F6E" fillOpacity="0.2" />
                <circle cx="62" cy="158" r="3" fill="#0E9F6E" />
                <rect x="78" y="154" width="102" height="8" rx="4" fill="#CBD5E1" />

                {/* Right Card: Found Report */}
                <rect x="312" y="46" width="200" height="148" rx="16" fill="#F7F9FC" stroke="#E5EAF0" strokeWidth="2" />
                <rect x="328" y="64" width="70" height="22" rx="11" fill="#DDF7EC" />
                <text x="342" y="79" fill="#0B6E4F" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">FOUND</text>
                <rect x="328" y="100" width="150" height="12" rx="6" fill="#14243A" />
                <rect x="328" y="122" width="132" height="9" rx="4.5" fill="#94A3B8" />
                <rect x="328" y="142" width="160" height="32" rx="8" fill="#FFFFFF" stroke="#E5EAF0" />
                <circle cx="346" cy="158" r="7" fill="#14243A" fillOpacity="0.12" />
                <circle cx="346" cy="158" r="3" fill="#14243A" />
                <rect x="362" y="154" width="102" height="8" rx="4" fill="#CBD5E1" />

                {/* Center Connector */}
                <path d="M228 120H312" stroke="#0E9F6E" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="270" cy="120" r="24" fill="#14243A" />
                <circle cx="270" cy="120" r="10" stroke="#0E9F6E" strokeWidth="3" />
                <path d="M277 127L284 134" stroke="#DDF7EC" strokeWidth="3" strokeLinecap="round" />

                {/* Bottom Verification Bar */}
                <rect x="56" y="228" width="428" height="92" rx="18" fill="#0B1728" />
                <circle cx="102" cy="274" r="22" fill="#0E9F6E" />
                <path d="M93 274L99 280L112 267" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="142" y="254" width="196" height="12" rx="6" fill="#FFFFFF" />
                <rect x="142" y="278" width="252" height="9" rx="4.5" fill="#64748B" />
                <rect x="412" y="256" width="52" height="36" rx="10" fill="#14243A" stroke="#0E9F6E" strokeWidth="1.5" />
                <text x="424" y="279" fill="#DDF7EC" fontSize="13" fontWeight="700" fontFamily="Inter, sans-serif">92%</text>
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-b border-[#E5EAF0] bg-[#F7F9FC] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
              Platform Capabilities
            </h2>
            <span className="text-xs text-[#64748B]">
              {isAuthenticated ? `Active catalog: ${items.length} reports` : 'Sign in to view live recovery reports'}
            </span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Active Reports',
                value: isAuthenticated ? `${items.length}` : 'Protected',
                note: isAuthenticated ? 'Lost & Found entries' : 'Visible after member sign-in',
              },
              { label: 'Verification Safeguard', value: '100%', note: 'Private details hidden publicly' },
              { label: 'Recovery Workflow', value: '5 Steps', note: 'Tracked from report to handover' },
              { label: 'AI Agent Pipeline', value: '4 Agents', note: 'Visual, semantic, GPS & verification' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{stat.label}</p>
                <p className="mt-2 font-[var(--font-display)] text-3xl font-extrabold text-[#14243A]">{stat.value}</p>
                <p className="mt-1 text-xs text-[#64748B]">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b border-[#E5EAF0] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0E9F6E]">How It Works</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#14243A]">
              Structured recovery without exposing personal privacy
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Every report follows a transparent four-stage workflow designed to reunite owners and finders safely.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14243A] text-[#DDF7EC]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-[var(--font-display)] text-sm font-extrabold text-[#0E9F6E]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#14243A]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Found Items (Authenticated Only) */}
      <section className="border-b border-[#E5EAF0] bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {!isAuthenticated ? (
            <div className="rounded-3xl border border-[#E5EAF0] bg-white p-8 text-center shadow-xs sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF7EC] text-[#0E9F6E]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-[#14243A]">
                Protected Lost &amp; Found Directory
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#64748B]">
                To protect community privacy and prevent false claims, active lost and found item listings are only visible after signing in.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
                >
                  Sign In to Explore Items
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-5 py-2.5 text-sm font-semibold text-[#14243A] hover:border-[#0E9F6E]"
                >
                  Create Account
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0E9F6E]">Member Feed</span>
                  <h2 className="mt-2 text-3xl font-extrabold text-[#14243A]">Recently Found Items</h2>
                  <p className="mt-2 text-sm text-[#64748B]">
                    Only general location and public item attributes are visible. Confidential proof remains protected.
                  </p>
                </div>
                <Link
                  to="/explore?type=found"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
                >
                  View All Found Items
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {recentlyFound.length === 0 ? (
                <div className="mt-8">
                  <EmptyState
                    title="No found items reported yet"
                    description="Found belongings submitted by the community will appear here."
                    action={
                      <Link
                        to="/dashboard/report-found"
                        className="rounded-xl bg-[#0E9F6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B875D]"
                      >
                        Report a Found Item
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {recentlyFound.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Why Choose Us / About */}
      <section id="about" className="border-b border-[#E5EAF0] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0E9F6E]">Why Choose Us</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#14243A]">
              Designed for trust, speed, and community accountability
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Lost &amp; Found Detective replaces scattered bulletin boards with a unified, verifiable recovery experience.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF7EC] text-[#0E9F6E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#14243A]">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#14243A] py-16 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-8 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold text-white">
              Ready to report an item or search public listings?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Create a free public account to file lost or found reports, review potential matches, and track recovery progress end-to-end.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3.5">
            <Link
              to="/register"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0E9F6E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D]"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={isAuthenticated ? '/explore' : '/login'}
              className="inline-flex min-h-12 items-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {isAuthenticated ? 'Explore Items' : 'Sign In to Explore'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
