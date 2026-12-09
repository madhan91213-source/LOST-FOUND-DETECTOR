import { sendSuccess } from '../utils/response.js';
import { runCandidateMatching } from '../agents/matchingAgent.js';
import { analyzeItemDescription, answerDetectiveQuery } from '../services/aiService.js';
import {
  sanitizePublicRecord,
  validateAssistantPayload,
  validateInvestigatePayload,
} from '../utils/security.js';

export { sanitizePublicRecord };

export async function listPublicItems(_req, res) {
  return sendSuccess(res, {
    items: [],
    note: 'Connect Supabase PostgreSQL in Phase 2 for persistent database storage.',
  });
}

export async function investigateMatches(req, res, next) {
  try {
    const validated = validateInvestigatePayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({
        ok: false,
        message: validated.error,
      });
    }

    const [analysis, matches] = await Promise.all([
      analyzeItemDescription(validated.item),
      runCandidateMatching(validated.item, validated.candidates),
    ]);

    return sendSuccess(res, { analysis, matches });
  } catch (err) {
    return next(err);
  }
}

export async function queryDetectiveAssistant(req, res, next) {
  try {
    const validated = validateAssistantPayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({
        ok: false,
        message: validated.error,
      });
    }

    const geminiResponse = await answerDetectiveQuery(validated.query, validated.items);

    return sendSuccess(res, {
      geminiResponse,
    });
  } catch (err) {
    return next(err);
  }
}
