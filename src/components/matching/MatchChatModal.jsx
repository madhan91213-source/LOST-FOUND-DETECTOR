import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, MessageSquare, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { databaseService } from '../../services/databaseService';
import { formatDateTime } from '../../utils/formatters';

export function MatchChatModal({
  open,
  onClose,
  match,
  onDismissMatch,
  onApproveHandover,
  onCompleteReturn,
}) {
  const { user } = useAuth();
  const {
    matchMessages,
    appendMatchMessageLocal,
    sendMatchMessage,
    isLiveDatabase,
  } = useAppData();

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  const matchId = match?.id;
  const threadMessages = useMemo(() => {
    if (!matchId) return [];
    return matchMessages
      .filter((m) => m.matchId === matchId)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [matchMessages, matchId]);

  const isFinder = Boolean(match?.foundItem?.reporterId && match.foundItem.reporterId === user?.id);
  const counterpartyLabel = isFinder ? 'Owner / Claimant' : 'Finder';
  const counterpartyName = isFinder
    ? match?.lostItem?.reporterName || 'Item Owner'
    : match?.foundItem?.reporterName || 'Community Finder';

  const starterPrompts = isFinder
    ? [
        `Hi! Before proceeding, can you share a unique mark, wallpaper, sticker, or detail inside "${match?.foundItem?.name}"?`,
        'Could you confirm the exact brand/model or one accessory kept with this item?',
        'Where and around what time did you last have it?',
      ]
    : [
        `Hi ${counterpartyName}, I believe "${match?.foundItem?.name}" is my lost item! Ask me any verification question you need.`,
        'Thank you for reporting this found item. Where can I verify and collect it safely?',
      ];

  useEffect(() => {
    if (!open || !match?.id || !isLiveDatabase) return;
    let active = true;

    async function loadThread() {
      setLoadingHistory(true);
      setError('');
      try {
        const rows = await databaseService.fetchMatchMessages(match.id);
        if (!active) return;
        rows.forEach((row) => appendMatchMessageLocal(row));
      } catch (err) {
        if (!active) return;
        const msg = err?.message || '';
        if (msg.toLowerCase().includes('match_messages')) {
          setError(
            'Chat table (public.match_messages) is not yet created in Supabase. Run the updated supabase/schema.sql in your Supabase SQL Editor.'
          );
        } else {
          setError(msg || 'Unable to load chat messages right now.');
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }

    loadThread();
    const unsubscribe = databaseService.subscribeToMatchMessages(
      match.id,
      appendMatchMessageLocal
    );

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [open, match?.id, isLiveDatabase, appendMatchMessageLocal]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, threadMessages.length]);

  if (!match) return null;

  const handleSend = async (e) => {
    e?.preventDefault();
    if (sending) return;
    setError('');
    setSending(true);
    try {
      await sendMatchMessage(match.id, draft, user);
      setDraft('');
    } catch (err) {
      setError(err?.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Recovery Chat with ${counterpartyLabel}: ${counterpartyName}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Matched item strip */}
        <div className="grid gap-3 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3 sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <img
              src={match.lostItem.imageUrl}
              alt={match.lostItem.name}
              className="h-11 w-11 shrink-0 rounded-lg border border-[#E5EAF0] bg-white object-cover"
            />
            <div className="min-w-0">
              <StatusBadge status="lost" />
              <p className="mt-0.5 truncate text-xs font-bold text-[#14243A]">
                {match.lostItem.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <img
              src={match.foundItem.imageUrl}
              alt={match.foundItem.name}
              className="h-11 w-11 shrink-0 rounded-lg border border-[#E5EAF0] bg-white object-cover"
            />
            <div className="min-w-0">
              <StatusBadge status="found" />
              <p className="mt-0.5 truncate text-xs font-bold text-[#14243A]">
                {match.foundItem.name}
              </p>
            </div>
          </div>
        </div>

        {/* Privacy notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/45 px-3.5 py-2.5 text-xs text-[#0B6E4F]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isFinder ? (
              <>
                <strong>Finder Verification Chat:</strong> Ask the claimant specific questions about hidden marks, contents, or details here. If their answers seem genuine, click <strong>Genuine — Proceed to Handover</strong>; if not, remove the match.
              </>
            ) : (
              <>
                Moderated platform chat keeps personal phone numbers and emails private. Answer the finder&apos;s verification questions here so they can approve handover.
              </>
            )}
          </span>
        </div>

        {/* Message thread */}
        <div className="h-64 space-y-3 overflow-y-auto rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5">
          {loadingHistory && threadMessages.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#64748B]">
              Loading conversation...
            </p>
          ) : threadMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-3 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0E9F6E] shadow-xs">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#14243A]">
                  Start chatting with {counterpartyName}
                </p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Send a message or pick a quick starter below.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setDraft(prompt)}
                    className="rounded-xl border border-[#E5EAF0] bg-white px-3 py-1.5 text-left text-[11px] font-medium text-[#172B45] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            threadMessages.map((msg) => {
              const isMine =
                msg.senderId === user?.id ||
                (!msg.senderId && msg.senderName === user?.fullName);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isMine
                        ? 'rounded-br-sm bg-[#14243A] text-white'
                        : 'rounded-bl-sm border border-[#E5EAF0] bg-white text-[#172B45]'
                    }`}
                  >
                    <p className={`mb-1 text-[10px] font-semibold ${isMine ? 'text-emerald-300' : 'text-[#64748B]'}`}>
                      {isMine ? 'You' : msg.senderName}
                    </p>
                    <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-[#64748B]">
                    {formatDateTime(msg.createdAt)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700"
          >
            {error}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSend} className="space-y-2">
          <div className="flex gap-2">
            <label htmlFor="match-chat-input" className="sr-only">
              Write a message to {counterpartyName}
            </label>
            <input
              id="match-chat-input"
              type="text"
              value={draft}
              maxLength={1000}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError('');
              }}
              placeholder={`Message ${counterpartyName}...`}
              className="min-h-11 flex-1 rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>

        {/* Footer quick actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3">
          {onDismissMatch && match.verificationStatus !== 'returned' ? (
            <button
              type="button"
              onClick={() => {
                onDismissMatch(match.id);
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isFinder ? 'Not Genuine — Remove' : "It's Not Mine — Remove Match"}
            </button>
          ) : (
            <span />
          )}

          {isFinder &&
            onApproveHandover &&
            match.verificationStatus !== 'verified' &&
            match.verificationStatus !== 'returned' && (
              <button
                type="button"
                onClick={() => {
                  onApproveHandover(match);
                  onClose?.();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Genuine — Proceed to Handover
              </button>
            )}

          {isFinder && onCompleteReturn && match.verificationStatus === 'verified' && (
            <button
              type="button"
              onClick={() => {
                onCompleteReturn(match);
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm Item Returned
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
