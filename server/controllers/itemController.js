import { sendSuccess } from '../utils/response.js';
import { runCandidateMatching } from '../agents/matchingAgent.js';
import { analyzeItemDescription, answerDetectiveQuery } from '../services/aiService.js';

/**
 * Strips confidential fields so server responses never leak private details publicly.
 */
export function sanitizePublicRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const { privateDetails: _hiddenPrivate, adminReferenceNote: _hiddenNote, ...safe } = record;
  return safe;
}

export async function listPublicItems(_req, res) {
  return sendSuccess(res, {
    items: [],
    note: 'Connect Supabase PostgreSQL in Phase 2 for persistent database storage.',
  });
}

export async function investigateMatches(req, res, next) {
  try {
    const { item, candidates = [] } = req.body || {};
    if (!item || !item.name || !item.type) {
      return res.status(400).json({
        ok: false,
        message: 'Valid item payload (name and type) is required.',
      });
    }

    const [analysis, matches] = await Promise.all([
      analyzeItemDescription(item),
      runCandidateMatching(item, candidates.map(sanitizePublicRecord)),
    ]);

    return sendSuccess(res, { analysis, matches });
  } catch (err) {
    return next(err);
  }
}

export async function queryDetectiveAssistant(req, res, next) {
  try {
    const { query, items = [] } = req.body || {};
    if (!query || !String(query).trim()) {
      return res.status(400).json({
        ok: false,
        message: 'Query text is required.',
      });
    }

    const safeItems = items.map(sanitizePublicRecord).filter(Boolean);
    const geminiResponse = await answerDetectiveQuery(String(query).trim(), safeItems);

    return sendSuccess(res, {
      geminiResponse,
    });
  } catch (err) {
    return next(err);
  }
}
