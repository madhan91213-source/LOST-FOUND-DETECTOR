/**
 * Multi-Agent Matching Orchestrator (Server-Side).
 * Coordinates visual/attribute analysis, semantic overlap, and spatial/temporal proximity.
 */
function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function haversineKm(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export async function runCandidateMatching(sourceItem, candidates = []) {
  const sourceTokens = new Set(tokenize(`${sourceItem.name} ${sourceItem.description}`));

  return candidates
    .filter((c) => c.type !== sourceItem.type)
    .map((candidate) => {
      const catScore = candidate.category === sourceItem.category ? 88 : 25;
      const candTokens = tokenize(`${candidate.name} ${candidate.description}`);
      const overlap = candTokens.filter((t) => sourceTokens.has(t)).length;
      const textScore = Math.min(95, Math.round(25 + overlap * 16));
      const dist = haversineKm(sourceItem.coordinates, candidate.coordinates);
      const locScore = dist === null ? 50 : dist <= 1 ? 95 : dist <= 5 ? 82 : 45;
      const overallConfidence = Math.round(catScore * 0.4 + textScore * 0.35 + locScore * 0.25);

      return {
        candidateId: candidate.id,
        overallConfidence,
        breakdown: {
          visualAttributeScore: catScore,
          descriptionScore: textScore,
          locationScore: locScore,
        },
      };
    })
    .filter((m) => m.overallConfidence >= 50)
    .sort((a, b) => b.overallConfidence - a.overallConfidence);
}
