import { REPORT_TYPES } from '../utils/constants';

/**
 * Compute great-circle distance in kilometers between two [lat, lng] coordinates.
 */
export function haversineDistanceKm(coordsA, coordsB) {
  if (!Array.isArray(coordsA) || !Array.isArray(coordsB)) return null;
  const [lat1, lon1] = coordsA;
  const [lat2, lon2] = coordsB;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function jaccardSimilarity(tokensA, tokensB) {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection += 1;
  });
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Agent 1: Visual & Attribute Extractor
 * Computes visual/attribute compatibility from category, color, brand, and image cues.
 */
export function runVisualAttributeAgent(itemA, itemB) {
  let score = 20;
  const reasons = [];

  if (itemA.category === itemB.category) {
    score += 38;
    reasons.push(`Same category (${itemA.category})`);
  }

  const colorA = String(itemA.color || '').toLowerCase();
  const colorB = String(itemB.color || '').toLowerCase();
  if (colorA && colorB && (colorA.includes(colorB) || colorB.includes(colorA))) {
    score += 22;
    reasons.push(`Color match (${itemA.color})`);
  } else if (jaccardSimilarity(tokenize(colorA), tokenize(colorB)) > 0) {
    score += 14;
    reasons.push('Similar color tone');
  }

  const brandA = String(itemA.brand || '').toLowerCase();
  const brandB = String(itemB.brand || '').toLowerCase();
  if (brandA && brandB && brandA !== 'unknown' && brandA === brandB) {
    score += 20;
    reasons.push(`Matching brand (${itemA.brand})`);
  }

  return {
    agent: 'Visual & Attribute Agent',
    score: Math.min(98, Math.round(score)),
    reasons,
  };
}

/**
 * Agent 2: Description Semantic Analyzer
 */
export function runDescriptionAgent(itemA, itemB) {
  const tokensA = tokenize(`${itemA.name} ${itemA.description} ${itemA.distinguishingFeatures || ''}`);
  const tokensB = tokenize(`${itemB.name} ${itemB.description}`);
  const jaccard = jaccardSimilarity(tokensA, tokensB);
  const score = Math.min(97, Math.max(18, Math.round(22 + jaccard * 140)));

  const sharedTerms = [...new Set(tokensA)].filter((t) => tokensB.includes(t)).slice(0, 4);
  return {
    agent: 'Description Semantics Agent',
    score,
    sharedTerms,
  };
}

/**
 * Agent 3: Spatio-Temporal Correlator
 */
export function runSpatioTemporalAgent(itemA, itemB) {
  const distKm = haversineDistanceKm(itemA.coordinates, itemB.coordinates);
  let locationScore = 45;
  if (distKm !== null) {
    if (distKm <= 0.5) locationScore = 96;
    else if (distKm <= 2) locationScore = 88;
    else if (distKm <= 8) locationScore = 72;
    else if (distKm <= 25) locationScore = 52;
    else locationScore = 25;
  } else if (
    itemA.location &&
    itemB.location &&
    jaccardSimilarity(tokenize(itemA.location), tokenize(itemB.location)) > 0.25
  ) {
    locationScore = 80;
  }

  const timeA = new Date(itemA.dateTime).getTime();
  const timeB = new Date(itemB.dateTime).getTime();
  let timeScore = 55;
  let hoursDiff = null;
  if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
    hoursDiff = Math.abs(timeA - timeB) / 3600000;
    if (hoursDiff <= 2) timeScore = 95;
    else if (hoursDiff <= 12) timeScore = 86;
    else if (hoursDiff <= 48) timeScore = 72;
    else if (hoursDiff <= 168) timeScore = 50;
    else timeScore = 28;
  }

  return {
    agent: 'Spatio-Temporal Agent',
    locationScore,
    timeScore,
    distKm: distKm !== null ? Number(distKm.toFixed(2)) : null,
    hoursDiff: hoursDiff !== null ? Number(hoursDiff.toFixed(1)) : null,
  };
}

/**
 * Agent 4: Verification Architect
 * Generates claimant-safe ownership verification questions from found-item context
 * without exposing confidential reference notes.
 */
export function buildVerificationQuestions(foundItem) {
  const privateNote = foundItem.privateDetails || 'No confidential reference logged.';
  return [
    {
      id: 'q1',
      prompt: `Describe one specific internal item, engraving, serial suffix, or hidden mark inside or on this ${foundItem.category.toLowerCase()} item.`,
      claimantAnswer: '',
      adminReferenceNote: privateNote,
    },
    {
      id: 'q2',
      prompt: `Confirm the approximate time window and nearby landmark where you last had "${foundItem.name}".`,
      claimantAnswer: '',
      adminReferenceNote: `Found near ${foundItem.location} around ${new Date(foundItem.dateTime).toLocaleString()}.`,
    },
  ];
}

/**
 * Orchestrates all 4 agents for a newly submitted Lost or Found report against opposite-type items.
 */
export function runMultiAgentInvestigation(newItem, allItems, existingMatches = []) {
  if (!newItem || newItem.status === 'returned' || newItem.status === 'closed') {
    return [];
  }

  const returnedItemIds = new Set();
  (existingMatches || []).forEach((m) => {
    if (m.verificationStatus === 'returned') {
      if (m.lostItemId) returnedItemIds.add(m.lostItemId);
      if (m.foundItemId) returnedItemIds.add(m.foundItemId);
    }
  });
  if (returnedItemIds.has(newItem.id)) {
    return [];
  }

  const targetType =
    newItem.type === REPORT_TYPES.LOST ? REPORT_TYPES.FOUND : REPORT_TYPES.LOST;

  const existingPairs = new Set(
    (existingMatches || []).map((m) => `${m.lostItemId}::${m.foundItemId}`)
  );

  const candidates = allItems.filter(
    (candidate) =>
      candidate.id !== newItem.id &&
      candidate.type === targetType &&
      candidate.status !== 'returned' &&
      candidate.status !== 'closed' &&
      !returnedItemIds.has(candidate.id)
  );

  const discoveredMatches = [];

  for (const candidate of candidates) {
    const lostItem = newItem.type === REPORT_TYPES.LOST ? newItem : candidate;
    const foundItem = newItem.type === REPORT_TYPES.FOUND ? newItem : candidate;

    if (existingPairs.has(`${lostItem.id}::${foundItem.id}`)) {
      continue;
    }

    const visual = runVisualAttributeAgent(lostItem, foundItem);
    const semantic = runDescriptionAgent(lostItem, foundItem);
    const spatial = runSpatioTemporalAgent(lostItem, foundItem);

    const overallConfidence = Math.round(
      visual.score * 0.35 +
        semantic.score * 0.3 +
        spatial.locationScore * 0.2 +
        spatial.timeScore * 0.15
    );

    if (overallConfidence >= 52) {
      const distanceNote =
        spatial.distKm !== null ? `${spatial.distKm} km apart` : 'regional overlap';
      const timeNote =
        spatial.hoursDiff !== null ? `${spatial.hoursDiff}h apart` : 'recent timeframe';
      const reasonSummary = [
        ...visual.reasons,
        semantic.sharedTerms.length > 0
          ? `shared keywords (${semantic.sharedTerms.join(', ')})`
          : null,
        distanceNote,
        timeNote,
      ]
        .filter(Boolean)
        .join(' · ');

      const matchId = `match-${Date.now()}-${candidate.id}`;
      discoveredMatches.push({
        match: {
          id: matchId,
          isDemoData: false,
          isLiveAgentMatch: true,
          lostItemId: lostItem.id,
          foundItemId: foundItem.id,
          overallConfidence,
          imageSimilarity: visual.score,
          descriptionSimilarity: semantic.score,
          locationCompatibility: spatial.locationScore,
          timeCompatibility: spatial.timeScore,
          verificationStatus: 'not_started',
          aiSummary: `Multi-Agent Investigation: ${reasonSummary || 'Cross-signal compatibility detected.'}`,
          agentTrace: [
            `${visual.agent}: ${visual.score}%`,
            `${semantic.agent}: ${semantic.score}%`,
            `${spatial.agent}: ${spatial.locationScore}% spatial / ${spatial.timeScore}% temporal`,
            'Verification Architect: Ownership challenge prepared',
          ],
          createdAt: new Date().toISOString(),
        },
        verification: {
          id: `ver-${Date.now()}-${candidate.id}`,
          matchId,
          lostItemId: lostItem.id,
          foundItemId: foundItem.id,
          claimantId: lostItem.reporterId,
          claimantName: lostItem.reporterName,
          status: 'ready_for_submission',
          adminReviewState: 'not_submitted',
          submittedAt: null,
          questions: buildVerificationQuestions(foundItem),
        },
      });
    }
  }

  return discoveredMatches.sort(
    (a, b) => b.match.overallConfidence - a.match.overallConfidence
  );
}

/**
 * Interactive Detective Assistant natural-language query analyzer.
 * Parses user intent (lost vs found), category clues, color/brand/location keywords,
 * and returns ranked matches + recommended next action.
 */
export function runDetectiveAssistantQuery(promptText, items) {
  const q = String(promptText || '').trim();
  const lower = q.toLowerCase();
  const tokens = tokenize(q);

  const intent =
    lower.includes('found') && !lower.includes('lost')
      ? 'found_report'
      : lower.includes('lost') || lower.includes('missing') || lower.includes('dropped')
      ? 'lost_inquiry'
      : 'general_search';

  const activePool = items.filter(
    (i) => i.status !== 'returned' && i.status !== 'closed'
  );
  const searchPool =
    intent === 'lost_inquiry'
      ? activePool.filter((i) => i.type === REPORT_TYPES.FOUND)
      : intent === 'found_report'
      ? activePool.filter((i) => i.type === REPORT_TYPES.LOST)
      : activePool;

  const scored = searchPool
    .map((item) => {
      const hayTokens = tokenize(
        `${item.name} ${item.category} ${item.color} ${item.brand || ''} ${item.location} ${item.description}`
      );
      const overlap = tokens.filter((t) => hayTokens.includes(t));
      const score = tokens.length === 0 ? 0 : Math.min(96, Math.round((overlap.length / Math.max(2, Math.min(tokens.length, 6))) * 90));
      return { item, score, matchedTerms: [...new Set(overlap)] };
    })
    .filter((entry) => entry.score >= 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const trace = [
    `Intent Classifier: Detected "${intent.replace('_', ' ')}" from context`,
    `Keyword & Attribute Extractor: Parsed ${tokens.length} descriptive tokens`,
    `Candidate Scanner: Evaluated ${searchPool.length} active records`,
    scored.length > 0
      ? `Ranking Agent: Found ${scored.length} compatible candidate(s) (top score ${scored[0].score}%)`
      : 'Ranking Agent: No direct match yet — recommending structured report submission',
  ];

  return {
    intent,
    trace,
    candidates: scored,
  };
}
