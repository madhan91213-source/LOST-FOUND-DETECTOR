import { useMemo } from 'react';
import { Info, Sparkles } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { matchingService } from '../../services/matchingService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { MatchCard } from '../../components/matching/MatchCard';
import { EmptyState } from '../../components/common/EmptyState';

export function PotentialMatchesPage() {
  useDocumentTitle('Potential Matches');
  const { items, matches, verifications, isLiveDatabase, reviewMatch } = useAppData();

  const enrichedMatches = useMemo(
    () => matchingService.enrichMatchesWithItems(matches, items),
    [matches, items]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Potential Matches</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          AI Investigation workspace comparing candidate lost and found reports across visual, descriptive, spatial, and temporal signals.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-xs leading-relaxed text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <span>
          {isLiveDatabase ? (
            <>
              <strong>Live Multi-Agent Investigation:</strong> Matches shown here are computed automatically when Lost and Found reports align across category, description, location, and time.
            </>
          ) : (
            <>
              <strong>Demonstration Data Notice:</strong> Initial sample scores are static demonstration data, while newly submitted reports run live multi-agent scoring.
            </>
          )}
        </span>
      </div>

      {enrichedMatches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No candidate matches available"
          description="When lost and found reports align, candidate investigation cards will appear here."
        />
      ) : (
        <div className="space-y-5">
          {enrichedMatches.map((match) => {
            const linkedVer = verifications.find((v) => v.matchId === match.id);
            return (
              <MatchCard
                key={match.id}
                match={match}
                verificationId={linkedVer?.id}
                onDismiss={(id) => reviewMatch(id, 'dismissed')}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
