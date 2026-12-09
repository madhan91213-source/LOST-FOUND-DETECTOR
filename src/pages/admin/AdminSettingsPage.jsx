import { useState } from 'react';
import { CheckCircle2, Database, KeyRound, Sparkles } from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';

export function AdminSettingsPage() {
  useDocumentTitle('Admin — Settings');
  const [requireManualApproval, setRequireManualApproval] = useState(true);
  const [maskExactCoords, setMaskExactCoords] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Platform Settings</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Configure moderation policies and monitor future backend &amp; AI integration readiness.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#14243A]">Verification &amp; Privacy Rules</h2>

          <label className="flex items-start gap-3 rounded-xl border border-[#E5EAF0] p-4">
            <input
              type="checkbox"
              checked={requireManualApproval}
              onChange={(e) => setRequireManualApproval(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#0E9F6E]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#14243A]">
                Require Administrator Approval Before Handover
              </span>
              <span className="text-xs text-[#64748B]">
                Prevent automated release of contact details until an administrator reviews verification responses.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-[#E5EAF0] p-4">
            <input
              type="checkbox"
              checked={maskExactCoords}
              onChange={(e) => setMaskExactCoords(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#0E9F6E]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#14243A]">
                Generalize Public Map Coordinates
              </span>
              <span className="text-xs text-[#64748B]">
                Show approximate neighborhood zones on public item maps while keeping exact addresses hidden.
              </span>
            </div>
          </label>

          {saved && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] px-4 py-2.5 text-xs font-semibold text-[#0B6E4F]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Policy settings updated for current session.
            </div>
          )}

          <button
            type="submit"
            className="rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
          >
            Save Policy Preferences
          </button>
        </form>

        <section className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#14243A]">Integration Roadmap Status</h2>
          <p className="text-xs text-[#64748B]">
            Service interfaces are prepared cleanly. No secret keys are stored in frontend code.
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-[#14243A]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Supabase PostgreSQL, Auth &amp; Storage</p>
                  <p className="text-xs text-[#64748B]">Phases 2 &amp; 3 interface ready</p>
                </div>
              </div>
              <StatusBadge status="open" label="Planned" />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#0E9F6E]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Gemini Vision &amp; Multi-Agent Matching</p>
                  <p className="text-xs text-[#64748B]">Phases 4 &amp; 5 backend pipeline ready</p>
                </div>
              </div>
              <StatusBadge status="open" label="Planned" />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <KeyRound className="h-5 w-5 text-[#0E9F6E]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Express.js REST API Gateway</p>
                  <p className="text-xs text-[#64748B]">Monorepo `server/` skeleton initialized</p>
                </div>
              </div>
              <StatusBadge status="active" label="Scaffolded" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
