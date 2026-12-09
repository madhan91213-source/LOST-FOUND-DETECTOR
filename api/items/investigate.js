import { runCandidateMatching } from '../../server/agents/matchingAgent.js';
import { analyzeItemDescription } from '../../server/services/aiService.js';
import {
  applySecurityHeaders,
  createRateLimiter,
  enforceServerlessRateLimit,
  validateInvestigatePayload,
} from '../../server/utils/security.js';

const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });

export default async function handler(req, res) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed.' });
  }

  if (!enforceServerlessRateLimit(limiter, req, res)) {
    return undefined;
  }

  try {
    const validated = validateInvestigatePayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({ ok: false, message: validated.error });
    }

    const [analysis, matches] = await Promise.all([
      analyzeItemDescription(validated.item),
      runCandidateMatching(validated.item, validated.candidates),
    ]);

    return res.status(200).json({ ok: true, data: { analysis, matches } });
  } catch {
    return res.status(500).json({ ok: false, message: 'Unable to complete match investigation right now.' });
  }
}
