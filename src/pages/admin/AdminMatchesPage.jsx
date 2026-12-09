import { useMemo } from 'react';
import { Info } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { matchingService } from '../../services/matchingService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { MatchCard } from '../../components/matching/MatchCard';

export function AdminMatchesPage() {
  useDocumentTitle('Admin — AI Matches');
  const { items, matches, reviewMatch } = useAppData();

  const enriched = useMemo(
    () => matchingService.enrichMatchesWithItems(matches, items),
    [matches, items]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">AI Match Review Queue</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Evaluate candidate matches before routing them for formal ownership verification.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-xs text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <span>
          <strong>Demonstration Data:</strong> Match confidence scores are sample placeholders until Phase 4 Gemini Vision &amp; embedding pipelines are connected.
        </span>
      </div>

      <div className="space-y-5">
        {enriched.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            showAdminActions
            onDismiss={(id) => reviewMatch(id, 'dismissed')}
            onApproveMatch={(id) => reviewMatch(id, 'pending_review')}
          />
        ))}
      </div>
    </div>
  );
}
