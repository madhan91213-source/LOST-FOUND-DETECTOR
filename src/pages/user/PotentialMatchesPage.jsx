import { useEffect, useMemo, useState } from 'react';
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
    requestHandover,
    confirmMatchHandover,
  } = useAppData();

  const [searchParams] = useSearchParams();
  const [activeChatMatchId, setActiveChatMatchId] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [rescanning, setRescanning] = useState(false);
  const [viewTab, setViewTab] = useState('active');

  const urlMatchId = searchParams.get('match');

  const { allMatches, activeMatches, historyMatches } = useMemo(() => {
    const all = matchingService.enrichMatchesWithItems(matches, items, {
      includeDismissed: true,
      includeReturned: true,
    });
    const returnedItemIds = new Set();
    items.forEach((item) => {
      if (item.status === 'returned' || item.status === 'closed') {
        returnedItemIds.add(item.id);
      }
    });
    all.forEach((m) => {
      if (m.verificationStatus === 'returned') {
        if (m.lostItemId) returnedItemIds.add(m.lostItemId);
        if (m.foundItemId) returnedItemIds.add(m.foundItemId);
      }
    });

    const active = all.filter(
      (m) =>
        m.verificationStatus !== 'returned' &&
        m.verificationStatus !== 'dismissed' &&
        !returnedItemIds.has(m.lostItemId) &&
        !returnedItemIds.has(m.foundItemId) &&
        m.lostItem?.status !== 'returned' &&
        m.foundItem?.status !== 'returned'
    );
    const history = all.filter(
      (m) =>
        m.verificationStatus === 'returned' ||
        m.verificationStatus === 'dismissed' ||
        returnedItemIds.has(m.lostItemId) ||
        returnedItemIds.has(m.foundItemId) ||
        m.lostItem?.status === 'returned' ||
        m.foundItem?.status === 'returned'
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
    () => allMatches.find((m) => m.id === activeChatMatchId) || null,
    [allMatches, activeChatMatchId]
  );

  const effectiveViewTab = useMemo(() => {
    if (urlMatchId && viewTab === 'active') {
      if (historyMatches.some((m) => m.id === urlMatchId)) return 'history';
      if (activeMatches.some((m) => m.id === urlMatchId)) return 'active';
    }
    return viewTab;
  }, [urlMatchId, viewTab, activeMatches, historyMatches]);

  useEffect(() => {
    if (!urlMatchId) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`match-${urlMatchId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    return () => clearTimeout(timer);
  }, [urlMatchId, effectiveViewTab, allMatches.length]);

  const closeChatModal = () => {
    setActiveChatMatchId(null);
  };

  const handleDismiss = (matchId) => {
    reviewMatch(matchId, 'dismissed');
    if (activeChatMatchId === matchId) {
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

  const handleRequestHandover = async (match) => {
    await requestHandover(match);
    setStatusBanner('Handover requested! The finder has been notified.');
  };

  const handleConfirmHandover = async (match, role, ownerDecision = true) => {
    const result = await confirmMatchHandover(match, role, ownerDecision);
    if (result?.rejectedHandover) {
      setStatusBanner(
        'Marked as Not Handovered. Status stays open and the finder has been notified.'
      );
    } else if (result?.completed) {
      setStatusBanner(
        'Status is now Completed for both parties! Archived to Past / History and removed from active listings.'
      );
    } else {
      setStatusBanner(
        'Marked Handovered! Waiting for the owner to confirm Handovered or Not Handovered.'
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
              { id: 'active', label: `Active (${activeMatches.length})` },
              { id: 'history', label: `Past / History (${historyMatches.length})` },
              { id: 'all', label: `All (${allMatches.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  effectiveViewTab === tab.id ? 'bg-[#14243A] text-white' : 'text-[#64748B] hover:text-[#14243A]'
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
            {rescanning ? 'Refreshing...' : 'Refresh Matches'}
          </button>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-xs leading-relaxed text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <span>
          {isLiveDatabase ? (
            <>
              <strong>Two-Gate Verification &amp; Parallel Handover:</strong> Lost owners click <strong>Yes, It&apos;s Mine</strong> and finders pass <strong>Owner Verification (&check; / &times;)</strong>. Then lost owners can click <strong>Request Handover</strong>, finders click <strong>Handovered</strong>, and once the lost owner confirms <strong>Handovered</strong>, both sides reach <strong>Completed</strong>.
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

      {effectiveViewTab !== 'history' && (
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
                  highlighted={match.id === urlMatchId}
                  onOpenChat={handleOpenChat}
                  onOwnerConfirm={handleOwnerConfirm}
                  onApproveHandover={handleApproveHandover}
                  onRequestHandover={handleRequestHandover}
                  onConfirmHandover={handleConfirmHandover}
                  onDismiss={handleDismiss}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {(effectiveViewTab === 'history' || (effectiveViewTab === 'all' && historyMatches.length > 0)) && (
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
                  highlighted={match.id === urlMatchId}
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
        onRequestHandover={handleRequestHandover}
        onConfirmHandover={handleConfirmHandover}
      />
    </div>
  );
}
