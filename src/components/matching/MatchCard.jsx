import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Trash2,
  CheckCircle2,
  Check,
  X,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

function ScoreBar({ label, score }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-[#64748B]">{label}</span>
        <span className="font-semibold text-[#14243A]">{score}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F9FC]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            score >= 80 ? 'bg-[#0E9F6E]' : score >= 55 ? 'bg-amber-500' : 'bg-slate-400'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function MatchCard({
  match,
  currentUserId,
  messageCount = 0,
  onOpenChat,
  onOwnerConfirm,
  onApproveHandover,
  onRequestHandover,
  onConfirmHandover,
  onDismiss,
  showAdminActions = false,
  onApproveMatch,
  readOnlyHistory = false,
  highlighted = false,
}) {
  const { lostItem, foundItem } = match;
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const isFinder = Boolean(foundItem.reporterId && foundItem.reporterId === currentUserId);
  const isLostOwner = Boolean(lostItem.reporterId && lostItem.reporterId === currentUserId);
  const ownerConfirmed = Boolean(
    match.ownerConfirmed ||
      match.verificationStatus === 'owner_confirmed' ||
      match.verificationStatus === 'verified' ||
      match.verificationStatus === 'returned'
  );
  const finderVerified = Boolean(
    match.finderVerified ||
      match.verificationStatus === 'finder_verified' ||
      match.verificationStatus === 'verified' ||
      match.verificationStatus === 'returned'
  );
  const isVerifiedHandover = match.verificationStatus === 'verified';
  const isReturned = match.verificationStatus === 'returned';
  const isDismissed = match.verificationStatus === 'dismissed';
  const ownerDone = Boolean(match.ownerHandovered);
  const finderDone = Boolean(match.finderHandovered);

  const chatButtonLabel = isFinder
    ? messageCount > 0
      ? `Chat & Verify Owner (${messageCount})`
      : 'Chat & Verify Owner'
    : messageCount > 0
      ? `Chat with Finder (${messageCount})`
      : 'Chat with Finder';

  return (
    <article
      id={`match-${match.id}`}
      className={`rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md ${
        highlighted
          ? 'border-[#0E9F6E] ring-2 ring-[#0E9F6E]/30'
          : 'border-[#E5EAF0]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {highlighted && (
            <span className="rounded-full bg-[#0E9F6E] px-2.5 py-0.5 text-[11px] font-bold text-white">
              Selected Match
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14243A] px-3 py-1 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
            {match.overallConfidence}% Match Confidence
          </span>
          {match.isLiveAgentMatch ? (
            <span className="rounded-full border border-[#A7E8CE] bg-[#DDF7EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#0B6E4F]">
              Live Agent Match
            </span>
          ) : (
            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
              Demonstration Data
            </span>
          )}
          <StatusBadge status={match.verificationStatus} />
        </div>
        <span className="text-xs text-[#64748B]">Analyzed {formatDate(match.createdAt)}</span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="flex gap-3.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5">
          <img
            src={lostItem.imageUrl}
            alt={lostItem.name}
            className="h-20 w-20 shrink-0 rounded-lg border border-[#E5EAF0] bg-white object-cover"
          />
          <div className="min-w-0">
            <StatusBadge status="lost" />
            <h3 className="mt-1.5 truncate text-sm font-bold text-[#14243A]">{lostItem.name}</h3>
            <p className="mt-0.5 truncate text-xs text-[#64748B]">{lostItem.location}</p>
            <Link to={`/items/${lostItem.id}`} className="mt-1.5 inline-block text-xs font-semibold text-[#0E9F6E] hover:underline">
              View Lost Report
            </Link>
          </div>
        </div>

        <div className="flex gap-3.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5">
          <img
            src={foundItem.imageUrl}
            alt={foundItem.name}
            className="h-20 w-20 shrink-0 rounded-lg border border-[#E5EAF0] bg-white object-cover"
          />
          <div className="min-w-0">
            <StatusBadge status="found" />
            <h3 className="mt-1.5 truncate text-sm font-bold text-[#14243A]">{foundItem.name}</h3>
            <p className="mt-0.5 truncate text-xs text-[#64748B]">{foundItem.location}</p>
            <Link to={`/items/${foundItem.id}`} className="mt-1.5 inline-block text-xs font-semibold text-[#0E9F6E] hover:underline">
              View Found Report
            </Link>
          </div>
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-[#F7F9FC] px-4 py-3 text-xs leading-relaxed text-[#172B45]">
        <strong className="text-[#14243A]">Investigation Summary:</strong> {match.aiSummary}
      </p>

      {Array.isArray(match.agentTrace) && match.agentTrace.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Multi-agent pipeline trace">
          {match.agentTrace.map((step) => (
            <li
              key={step}
              className="rounded-lg border border-[#E5EAF0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#64748B]"
            >
              {step}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreBar label="Image Similarity" score={match.imageSimilarity} />
        <ScoreBar label="Description Similarity" score={match.descriptionSimilarity} />
        <ScoreBar label="Location Compatibility" score={match.locationCompatibility} />
        <ScoreBar label="Time Compatibility" score={match.timeCompatibility} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5EAF0] pt-4">
        {showAdminActions ? (
          <>
            <button
              type="button"
              onClick={() => onDismiss?.(match.id)}
              className="rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-50 hover:text-[#14243A]"
            >
              Dismiss Match
            </button>
            <button
              type="button"
              onClick={() => onApproveMatch?.(match.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B875D]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Flag for Verification
            </button>
          </>
        ) : readOnlyHistory || isReturned || isDismissed ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-[#F7F9FC] px-2.5 py-1 text-xs font-semibold text-[#64748B]">
              Past / History &middot; {isReturned ? 'Handover Completed' : 'Dismissed'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenChat && messageCount > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenChat(match)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E]"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Chat History ({messageCount})
                </button>
              )}
              {isReturned && (
                <Link
                  to="/dashboard/recovery"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] px-4 py-2 text-xs font-semibold text-[#0B6E4F]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Returned — View Timeline
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {(!isFinder || isLostOwner) && onDismiss && (
              confirmingRemove ? (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5">
                  <span className="text-xs font-semibold text-rose-800">
                    Not your item? Remove this match?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingRemove(false);
                      onDismiss(match.id);
                    }}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Yes, Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingRemove(false)}
                    className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#64748B] hover:text-[#14243A]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingRemove(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  It&apos;s Not Mine — Remove
                </button>
              )
            )}

            {onOpenChat && (
              <button
                type="button"
                onClick={() => onOpenChat(match)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#14243A] bg-white px-4 py-2 text-xs font-semibold text-[#14243A] transition-colors hover:bg-[#14243A] hover:text-white"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                {chatButtonLabel}
              </button>
            )}

            {/* Gate 1: Lost Owner's "Yes, It's Mine" confirmation */}
            {(!isFinder || isLostOwner) && !isVerifiedHandover && (
              ownerConfirmed ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/60 px-3.5 py-2 text-xs font-semibold text-[#0B6E4F]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Claim Confirmed {!finderVerified ? '(Waiting for Finder Verification)' : ''}
                </span>
              ) : (
                onOwnerConfirm && (
                  <button
                    type="button"
                    onClick={() => onOwnerConfirm(match)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9F6E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B875D]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Yes, It&apos;s Mine
                  </button>
                )
              )
            )}

            {/* Gate 2: Finder's Owner Verification (Tick / Cross) */}
            {isFinder && !isVerifiedHandover && (
              finderVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Owner Verified &check; {!ownerConfirmed ? '(Waiting for Owner Confirmation)' : ''}
                </span>
              ) : (
                <div
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-1.5"
                  role="group"
                  aria-label="Owner Verification"
                >
                  <span className="text-xs font-semibold text-[#14243A]">
                    Owner Verification:
                  </span>
                  {onApproveHandover && (
                    <button
                      type="button"
                      onClick={() => onApproveHandover(match)}
                      aria-label="Verify owner and proceed"
                      title="Genuine owner — approve and proceed"
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0E9F6E] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B875D]"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Verify
                    </button>
                  )}
                  {onDismiss && (
                    <button
                      type="button"
                      onClick={() => onDismiss(match.id)}
                      aria-label="Reject claim and remove match"
                      title="Not genuine — remove match"
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      Reject
                    </button>
                  )}
                </div>
              )
            )}

            {isVerifiedHandover && onConfirmHandover && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC]/45 px-3 py-2">
                {match.handoverRequested && isFinder && !finderDone && (
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    Owner Requested Handover
                  </span>
                )}

                {isFinder && (
                  finderDone ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#0B6E4F]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Handovered (Waiting for Owner)
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onConfirmHandover(match, 'finder', true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E9F6E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B875D]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Handovered
                    </button>
                  )
                )}

                {(!isFinder || isLostOwner) && (
                  !finderDone ? (
                    match.handoverRequested ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#0B6E4F]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Handover Requested (Waiting for Finder)
                      </span>
                    ) : (
                      onRequestHandover && (
                        <button
                          type="button"
                          onClick={() => onRequestHandover(match)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#14243A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B1728]"
                        >
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          Request Handover
                        </button>
                      )
                    )
                  ) : ownerDone ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7E8CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#0B6E4F]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#14243A]">
                        Did you receive it?
                      </span>
                      <button
                        type="button"
                        onClick={() => onConfirmHandover(match, 'owner', true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0E9F6E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B875D]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Handovered
                      </button>
                      <button
                        type="button"
                        onClick={() => onConfirmHandover(match, 'owner', false)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Not Handovered
                      </button>
                    </div>
                  )
                )}

                <Link
                  to="/dashboard/recovery"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14243A] hover:text-[#0E9F6E]"
                >
                  Track
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

          </>
        )}
      </div>
    </article>
  );
}
