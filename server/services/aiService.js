/**
 * Server-side AI Vision & Description Analysis Service.
 * Uses GEMINI_API_KEY exclusively from server environment variables when configured,
 * with a structured deterministic attribute fallback so local evaluation always works cleanly.
 */
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function extractBase64ImagePart(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return null;
  const match = imageUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (!match) return null;
  return {
    inline_data: {
      mime_type: match[1] === 'image/jpg' ? 'image/jpeg' : match[1],
      data: match[2],
    },
  };
}

async function callGemini(parts, apiKey) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      DEFAULT_GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 400,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API returned status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return { text, modelVersion: data?.modelVersion || DEFAULT_GEMINI_MODEL };
}

export async function analyzeItemDescription(payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      mode: 'deterministic-fallback',
      extractedAttributes: {
        category: payload.category || 'Other',
        primaryColor: payload.color || 'Unspecified',
        keywords: String(payload.description || '')
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3)
          .slice(0, 6),
      },
    };
  }

  const parts = [
    {
      text: `You are an attribute extractor for Lost & Found Detective. Analyze this item and respond in valid JSON with keys: summary (1 concise sentence), category, primaryColor, brand, distinguishingKeywords (string array, max 5). Item: ${JSON.stringify(
        {
          type: payload.type,
          name: payload.name,
          category: payload.category,
          description: payload.description,
          color: payload.color,
          brand: payload.brand,
          location: payload.location,
        }
      )}`,
    },
  ];

  const imagePart = extractBase64ImagePart(payload.imageUrl);
  if (imagePart) {
    parts.push(imagePart);
  }

  const result = await callGemini(parts, apiKey);
  return {
    mode: 'gemini-live',
    visionUsed: Boolean(imagePart),
    modelVersion: result.modelVersion,
    output: result.text,
  };
}

export async function answerDetectiveQuery(query, publicItems = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const compactCatalog = publicItems.slice(0, 20).map((item) => ({
    id: item.id,
    type: item.type,
    name: item.name,
    category: item.category,
    color: item.color,
    brand: item.brand,
    location: item.location,
    dateTime: item.dateTime,
  }));

  const prompt = `You are the Lost & Found Detective AI Assistant. A user wrote: "${query}".
Active sanitized public catalog: ${JSON.stringify(compactCatalog)}.
Reply concisely in 2-3 sentences of plain text (no markdown asterisks or bullet lists) explaining which candidate item(s), if any, are the strongest matches based on item attributes, location, and timing, and advise them on the next step (inspect item or file a report). Never invent items not in the catalog.`;

  const result = await callGemini([{ text: prompt }], apiKey);
  return {
    mode: 'gemini-live',
    modelVersion: result.modelVersion,
    reply: result.text,
  };
}
