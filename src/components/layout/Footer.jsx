import { Link } from 'react-router-dom';
import { SearchCheck, ShieldCheck } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-[#E5EAF0] bg-[#0B1728] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14243A] text-[#0E9F6E]">
                <SearchCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-[var(--font-display)] text-lg font-bold text-white">
                Lost &amp; Found Detective
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              A public recovery network connecting lost belongings with the people who find them through structured verification, privacy-first listings, and AI-ready matching workflows.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
              Private verification details are never exposed in public listings
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="text-slate-400 transition-colors hover:text-white">
                  Explore Public Items
                </Link>
              </li>
              <li>
                <Link to="/dashboard/report-lost" className="text-slate-400 transition-colors hover:text-white">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/dashboard/report-found" className="text-slate-400 transition-colors hover:text-white">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="text-slate-400 transition-colors hover:text-white">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Account &amp; Safety</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-slate-400 transition-colors hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 transition-colors hover:text-white">
                  Create Public Account
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="text-slate-400 transition-colors hover:text-white">
                  Password Recovery
                </Link>
              </li>
              <li>
                <Link to="/#about" className="text-slate-400 transition-colors hover:text-white">
                  Verification Standards
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} Lost &amp; Found Detective. Public Recovery Platform.</p>
          <p>Phase 1 Frontend Preview — Structured for Supabase, Express &amp; Gemini integration.</p>
        </div>
      </div>
    </footer>
  );
}
