import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Info, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { matchingService } from '../../services/matchingService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { MatchCard } from '../../components/matching/MatchCard';
import { MatchChatModal } from '../../components/matching/MatchChatModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

export function PotentialMatchesPage() {
  useDocumentTitle('Potential Matches');
  const { user } = useAuth();
  const {
    items,
    matches,
    matchMessages,
    itemsLoading,
    isLiveDatabase,
    reviewMatch,
    rescanMatches,
    approveMatchHandover,
    confirmMatchHandover,
  } = useAppData();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeChatMatchId, setActiveChatMatchId] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [rescanning, setRescanning] = useState(false);

  const urlChatId = searchParams.get('chat');
  const resolvedChatMatchId = activeChatMatchId || urlChatId;

  const enrichedMatches = useMemo(
    () =>
      matchingService.enrichMatchesWithItems(matches, items, {
        includeDismissed: false,
        includeReturned: false,
      }),
    [matches, items]
  );

  const messageCountByMatch = useMemo(() => {
    const counts = new Map();
    matchMessages.forEach((msg) => {
      counts.set(msg.matchId, (counts.get(msg.matchId) || 0) + 1);
    });
    return counts;
  }, [matchMessages]);

  const activeChatMatch = useMemo(
    () => enrichedMatches.find((m) => m.id === resolvedChatMatchId) || null,
    [enrichedMatches, resolvedChatMatchId]
  );

  const closeChatModal = () => {
    setActiveChatMatchId(null);
    if (urlChatId) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleDismiss = (matchId) => {
    reviewMatch(matchId, 'dismissed');
    if (resolvedChatMatchId === matchId) {
      closeChatModal();
    }
    setStatusBanner('Match removed from your potential matches.');
  };

  const handleConfirmAndChat = (match) => {
    const isFinder = Boolean(match.foundItem?.reporterId && match.foundItem.reporterId === user?.id);
    if (!isFinder && match.verificationStatus === 'not_started') {
      reviewMatch(match.id, 'owner_confirmed');
    }
    setStatusBanner('');
    setActiveChatMatchId(match.id);
  };

  const handleApproveHandover = async (match) => {
    await approveMatchHandover(match);
    setStatusBanner('Claimant verified! Match moved to Handover Approval in Recovery Tracking.');
  };

  const handleConfirmHandover = async (match, role) => {
    const result = await confirmMatchHandover(match, role);
    if (result?.completed) {
      setStatusBanner(
        'Handover confirmed by both parties! Item removed from Explore listings and saved under Previous / Returned in My Reports.'
      );
    } else {
      setStatusBanner(
        'Your Handovered confirmation is saved. Waiting for the other party to confirm to complete recovery.'
      );
    }
  };

  const handleRescan = async () => {
    setRescanning(true);
    try {
      const count = await rescanMatches();
      setStatusBanner(
        count > 0
          ? `Re-scan complete: ${count} new candidate match${count > 1 ? 'es' : ''} found!`
          : 'Re-scan complete: all current lost and found reports are up to date.'
      );
    } finally {
      setRescanning(false);
    }
  };

  if (itemsLoading && enrichedMatches.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Potential Matches</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Loading your active multi-agent match investigations...
          </p>
        </div>
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Potential Matches</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Chat directly between lost owner and finder to verify ownership, then proceed with handover or remove mismatches.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRescan}
          disabled={rescanning}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${rescanning ? 'animate-spin' : ''}`} aria-hidden="true" />
          {rescanning ? 'Scanning...' : 'Re-scan Reports'}
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-xs leading-relaxed text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <span>
          {isLiveDatabase ? (
            <>
              <strong>Live Chat Verification:</strong> Lost item owners can confirm and chat with the finder or remove mismatches. Finders can ask verification questions in chat and proceed to handover once genuine.
            </>
          ) : (
            <>
              <strong>Demonstration Data Notice:</strong> Initial sample scores are static demonstration data, while newly submitted reports run live multi-agent scoring.
            </>
          )}
        </span>
      </div>

      {statusBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/60 px-4 py-3 text-xs font-medium text-[#0B6E4F]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {statusBanner}
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            className="font-semibold underline hover:text-[#14243A]"
          >
            Dismiss
          </button>
        </div>
      )}

      {enrichedMatches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No candidate matches available"
          description="When lost and found reports align, candidate investigation cards will appear here."
          action={
            <button
              type="button"
              onClick={handleRescan}
              disabled={rescanning}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${rescanning ? 'animate-spin' : ''}`} aria-hidden="true" />
              Re-scan My Reports
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {enrichedMatches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              currentUserId={user?.id}
              messageCount={messageCountByMatch.get(match.id) || 0}
              onConfirmAndChat={handleConfirmAndChat}
              onApproveHandover={handleApproveHandover}
              onConfirmHandover={handleConfirmHandover}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}

      <MatchChatModal
        open={Boolean(activeChatMatch)}
        onClose={closeChatModal}
        match={activeChatMatch}
        onDismissMatch={handleDismiss}
        onApproveHandover={handleApproveHandover}
        onConfirmHandover={handleConfirmHandover}
      />
    </div>
  );
}
