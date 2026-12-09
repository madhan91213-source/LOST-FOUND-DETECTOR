import { useEffect, useState } from 'react';
import { CheckCircle2, Database, KeyRound, RotateCcw, Sparkles } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatusBadge } from '../../components/common/StatusBadge';
import { apiRequest } from '../../services/apiClient';

export function AdminSettingsPage() {
  useDocumentTitle('Admin — Settings');
  const { isLiveDatabase, resetDemoData } = useAppData();
  const [requireManualApproval, setRequireManualApproval] = useState(true);
  const [maskExactCoords, setMaskExactCoords] = useState(true);
  const [saved, setSaved] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);
  const [apiHealth, setApiHealth] = useState(null);

  useEffect(() => {
    apiRequest('/health')
      .then((res) => setApiHealth(res?.data || null))
      .catch(() => setApiHealth(null));
  }, []);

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
          Configure moderation policies and monitor live database &amp; API integration status.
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
            >
              Save Policy Preferences
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setResetNotice(true);
                setTimeout(() => setResetNotice(false), 2500);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-2.5 text-sm font-semibold text-[#14243A] hover:border-[#0E9F6E]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Local Demo Data
            </button>
          </div>
          {resetNotice && (
            <p role="status" className="text-xs font-semibold text-[#0E9F6E]">
              Local sample catalog restored cleanly.
            </p>
          )}
        </form>

        <section className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#14243A]">Live Integration Status</h2>
          <p className="text-xs text-[#64748B]">
            Add keys in `.env` (frontend) and `server/.env` (backend) to switch from local persistence to cloud services.
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-[#14243A]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Supabase PostgreSQL, Auth &amp; Storage</p>
                  <p className="text-xs text-[#64748B]">
                    {isLiveDatabase
                      ? 'Connected to live Supabase project'
                      : 'Running in localStorage persistence fallback'}
                  </p>
                </div>
              </div>
              <StatusBadge
                status={isLiveDatabase ? 'active' : 'open'}
                label={isLiveDatabase ? 'Connected' : 'Local Mode'}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <KeyRound className="h-5 w-5 text-[#0E9F6E]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Express.js REST API Gateway</p>
                  <p className="text-xs text-[#64748B]">
                    {apiHealth ? 'Backend server responding on /api/health' : 'Start server (`cd server && npm run dev`)'}
                  </p>
                </div>
              </div>
              <StatusBadge
                status={apiHealth ? 'active' : 'open'}
                label={apiHealth ? 'Online' : 'Offline'}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#0E9F6E]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#14243A]">Gemini Vision &amp; Multi-Agent API</p>
                  <p className="text-xs text-[#64748B]">
                    {apiHealth?.integrations?.geminiConfigured
                      ? 'Live Gemini API enabled on server'
                      : 'Using deterministic multi-agent fallback'}
                  </p>
                </div>
              </div>
              <StatusBadge
                status={apiHealth?.integrations?.geminiConfigured ? 'active' : 'open'}
                label={apiHealth?.integrations?.geminiConfigured ? 'Live AI' : 'Fallback'}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
