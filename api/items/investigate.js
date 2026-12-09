import { runCandidateMatching } from '../../server/agents/matchingAgent.js';
import { analyzeItemDescription } from '../../server/services/aiService.js';

function sanitizePublicRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const { privateDetails: _hiddenPrivate, adminReferenceNote: _hiddenNote, ...safe } = record;
  return safe;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed.' });
  }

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

    return res.status(200).json({ ok: true, data: { analysis, matches } });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message || 'Internal server error.' });
  }
}
