import { answerDetectiveQuery } from '../../server/services/aiService.js';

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
    const { query, items = [] } = req.body || {};
    if (!query || !String(query).trim()) {
      return res.status(400).json({ ok: false, message: 'Query text is required.' });
    }

    const safeItems = items.map(sanitizePublicRecord).filter(Boolean);
    const geminiResponse = await answerDetectiveQuery(String(query).trim(), safeItems);

    return res.status(200).json({ ok: true, data: { geminiResponse } });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message || 'Internal server error.' });
  }
}
