/**
 * Ownership Verification Service.
 * Enforces strict separation between claimant-visible prompts and administrator-only
 * reference notes so correct answers are never exposed to claimants.
 */
export function sanitizeVerificationForClaimant(verification) {
  if (!verification) return null;
  return {
    ...verification,
    questions: verification.questions.map(({ adminReferenceNote: _omitted, ...safeQuestion }) => safeQuestion),
  };
}
