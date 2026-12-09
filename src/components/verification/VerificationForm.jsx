import { useState } from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { sanitizeVerificationForClaimant } from '../../services/verificationService';

export function VerificationForm({ verification, onSubmit }) {
  const safeVerification = sanitizeVerificationForClaimant(verification);
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    safeVerification?.questions.forEach((q) => {
      initial[q.id] = q.claimantAnswer || '';
    });
    return initial;
  });
  const [errors, setErrors] = useState({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  if (!safeVerification) return null;

  const isLocked =
    safeVerification.status === 'verified' ||
    safeVerification.status === 'pending_admin_review';

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    safeVerification.questions.forEach((q) => {
      if (!answers[q.id]?.trim() || answers[q.id].trim().length < 2) {
        nextErrors[q.id] = 'Please provide a specific answer to verify ownership.';
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit(safeVerification.id, answers);
    setSubmittedNotice(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs">
      <div className="flex items-start gap-3 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[#64748B]">
          <p className="font-semibold text-[#14243A]">Confidential Verification Protocol</p>
          <p className="mt-0.5">
            Reference details provided by the finder are encrypted and hidden from claimants. Your answers will be reviewed by an administrator before handover approval.
          </p>
        </div>
      </div>

      {safeVerification.questions.map((q, index) => (
        <div key={q.id}>
          <label
            htmlFor={`ver-q-${q.id}`}
            className="mb-1.5 block text-sm font-semibold text-[#14243A]"
          >
            {index + 1}. {q.prompt} <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <textarea
            id={`ver-q-${q.id}`}
            rows={2}
            disabled={isLocked}
            value={answers[q.id] || ''}
            onChange={(e) => {
              setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
              if (errors[q.id]) {
                setErrors((prev) => ({ ...prev, [q.id]: '' }));
              }
            }}
            aria-invalid={Boolean(errors[q.id])}
            aria-describedby={errors[q.id] ? `ver-err-${q.id}` : undefined}
            placeholder="Enter exact details only the rightful owner would know..."
            className="w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2.5 text-sm text-[#172B45] placeholder:text-[#64748B] focus:border-[#0E9F6E] focus:outline-none disabled:bg-[#F7F9FC] disabled:text-[#64748B]"
          />
          {errors[q.id] && (
            <p id={`ver-err-${q.id}`} role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors[q.id]}
            </p>
          )}
        </div>
      ))}

      {submittedNotice && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] px-4 py-3 text-sm font-medium text-[#0B6E4F]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Verification answers submitted for administrator review.
        </div>
      )}

      {!isLocked && (
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0E9F6E] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B875D]"
          >
            Submit Verification Answers
          </button>
        </div>
      )}
    </form>
  );
}
