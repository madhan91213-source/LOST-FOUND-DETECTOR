/**
 * AI Matching Service interface.
 * Phase 4/5 will connect to `/api/matches` backed by Gemini Vision,
 * image embeddings, and multi-agent verification reasoning.
 */
export const matchingService = {
  isLiveBackendConnected: false,

  enrichMatchesWithItems(
    matches,
    items,
    { includeDismissed = true, includeReturned = true } = {}
  ) {
    const itemMap = new Map(items.map((item) => [item.id, item]));
    return matches
      .filter((match) => includeDismissed || match.verificationStatus !== 'dismissed')
      .filter((match) => includeReturned || match.verificationStatus !== 'returned')
      .map((match) => ({
        ...match,
        lostItem: itemMap.get(match.lostItemId) || null,
        foundItem: itemMap.get(match.foundItemId) || null,
      }))
      .filter((m) => m.lostItem && m.foundItem);
  },

  validateChatMessage(body) {
    const trimmed = String(body || '').trim();
    if (!trimmed) {
      return { valid: false, error: 'Please enter a message before sending.' };
    }
    if (trimmed.length > 1000) {
      return { valid: false, error: 'Messages must be 1,000 characters or fewer.' };
    }
    return { valid: true, value: trimmed };
  },
};
