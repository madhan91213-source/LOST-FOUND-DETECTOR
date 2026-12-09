/**
 * AI Matching Service interface.
 * Phase 4/5 will connect to `/api/matches` backed by Gemini Vision,
 * image embeddings, and multi-agent verification reasoning.
 */
export const matchingService = {
  isLiveBackendConnected: false,

  enrichMatchesWithItems(matches, items) {
    const itemMap = new Map(items.map((item) => [item.id, item]));
    return matches
      .map((match) => ({
        ...match,
        lostItem: itemMap.get(match.lostItemId) || null,
        foundItem: itemMap.get(match.foundItemId) || null,
      }))
      .filter((m) => m.lostItem && m.foundItem);
  },
};
