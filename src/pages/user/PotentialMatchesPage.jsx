import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, History, Info, RefreshCw, Sparkles } from 'lucide-react';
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
    confirmOwnerMatch,
    approveMatchHandover,
    confirmMatchHandover,
  } = useAppData();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeChatMatchId, setActiveChatMatchId] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [rescanning, setRescanning] = useState(false);
  const [viewTab, setViewTab] = useState('all');

  const urlChatId = searchParams.get('chat');
  const resolvedChatMatchId = activeChatMatchId || urlChatId;

  const { allMatches, activeMatches, historyMatches } = useMemo(() => {
    const all = matchingService.enrichMatchesWithItems(matches, items, {
      includeDismissed: true,
      includeReturned: true,
    });
    const active = all.filter(
      (m) => m.verificationStatus !== 'returned' && m.verificationStatus !== 'dismissed'
    );
    const history = all.filter(
      (m) => m.verificationStatus === 'returned' || m.verificationStatus === 'dismissed'
    );
    return { allMatches: all, activeMatches: active, historyMatches: history };
  }, [matches, items]);

  const messageCountByMatch = useMemo(() => {
    const counts = new Map();
    matchMessages.forEach((msg) => {
      counts.set(msg.matchId, (counts.get(msg.matchId) || 0) + 1);
    });
    return counts;
  }, [matchMessages]);

  const activeChatMatch = useMemo(
    () => allMatches.find((m) => m.id === resolvedChatMatchId) || null,
    [allMatches, resolvedChatMatchId]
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
    setStatusBanner('Match removed and moved to Past / History.');
  };

  const handleOpenChat = (match) => {
    setStatusBanner('');
    setActiveChatMatchId(match.id);
  };

  const handleOwnerConfirm = async (match) => {
    const result = await confirmOwnerMatch(match);
    if (result?.verified) {
      setStatusBanner(
        'Both Owner ("Yes, It\'s Mine") and Finder Verification passed! You can now mark Handovered.'
      );
    } else {
      setStatusBanner(
        'Confirmed "Yes, It\'s Mine"! Waiting for the Finder to pass Owner Verification (✓) to proceed.'
      );
    }
  };

  const handleApproveHandover = async (match) => {
    const result = await approveMatchHandover(match);
    if (result?.verified) {
      setStatusBanner(
        'Owner verified and Owner confirmed "Yes, It\'s Mine"! Ready for mutual Handover.'
      );
    } else {
      setStatusBanner(
        'Owner Verification passed (✓)! Waiting for Lost Owner to click "Yes, It\'s Mine" to proceed.'
      );
    }
  };

  const handleConfirmHandover = async (match, role) => {
    const result = await confirmMatchHandover(match, role);
    if (result?.completed) {
      setStatusBanner(
        'Handover completed by both parties! Moved to Past / History and archived from Explore.'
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

  if (itemsLoading && allMatches.length === 0) {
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
            Chat to verify ownership. Handover proceeds once the lost owner clicks <strong>Yes, It&apos;s Mine</strong> and the finder passes <strong>Owner Verification</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#E5EAF0] bg-white p-0.5">
            {[
              { id: 'all', label: `All (${allMatches.length})` },
              { id: 'active', label: `Active (${activeMatches.length})` },
              { id: 'history', label: `Past / History (${historyMatches.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewTab === tab.id ? 'bg-[#14243A] text-white' : 'text-[#64748B] hover:text-[#14243A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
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
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-xs leading-relaxed text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <span>
          {isLiveDatabase ? (
            <>
              <strong>Two-Gate Verification &amp; Live Chat:</strong> Lost owners chat with the finder and click <strong>Yes, It&apos;s Mine</strong>. Finders ask verification questions in chat and click <strong>Owner Verification (&check; / &times;)</strong>. When both pass, parallel <strong>Mark Handovered</strong> unlocks.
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

      {viewTab !== 'history' && (
        <section className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
            Active Matches ({activeMatches.length})
          </h2>
          {activeMatches.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No active candidate matches"
              description="When lost and found reports align, active candidate investigation cards will appear here."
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
              {activeMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  currentUserId={user?.id}
                  messageCount={messageCountByMatch.get(match.id) || 0}
                  onOpenChat={handleOpenChat}
                  onOwnerConfirm={handleOwnerConfirm}
                  onApproveHandover={handleApproveHandover}
                  onConfirmHandover={handleConfirmHandover}
                  onDismiss={handleDismiss}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {(viewTab === 'history' || (viewTab === 'all' && historyMatches.length > 0)) && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
              Past / History ({historyMatches.length})
            </h2>
          </div>

          {historyMatches.length === 0 ? (
            <EmptyState
              icon={History}
              title="No match history yet"
              description="Completed handovers and dismissed matches appear here under Past / History."
            />
          ) : (
            <div className="space-y-5">
              {historyMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  currentUserId={user?.id}
                  messageCount={messageCountByMatch.get(match.id) || 0}
                  onOpenChat={handleOpenChat}
                  readOnlyHistory
                />
              ))}
            </div>
          )}
        </section>
      )}

      <MatchChatModal
        open={Boolean(activeChatMatch)}
        onClose={closeChatModal}
        match={activeChatMatch}
        onDismissMatch={handleDismiss}
        onOwnerConfirm={handleOwnerConfirm}
        onApproveHandover={handleApproveHandover}
        onConfirmHandover={handleConfirmHandover}
      />
    </div>
  );
}
