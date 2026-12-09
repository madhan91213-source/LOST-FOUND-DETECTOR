import { answerDetectiveQuery } from '../../server/services/aiService.js';
import { applySecurityHeaders, validateAssistantPayload } from '../../server/utils/security.js';

export default async function handler(req, res) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed.' });
  }

  try {
    const validated = validateAssistantPayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({ ok: false, message: validated.error });
    }

    const geminiResponse = await answerDetectiveQuery(validated.query, validated.items);

    return res.status(200).json({ ok: true, data: { geminiResponse } });
  } catch {
    return res.status(500).json({ ok: false, message: 'Unable to process assistant request right now.' });
  }
}
