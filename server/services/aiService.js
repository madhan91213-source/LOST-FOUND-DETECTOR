/**
 * Server-side AI Vision & Description Analysis Service.
 * Uses GEMINI_API_KEY exclusively from server environment variables when configured,
 * with a structured deterministic attribute fallback so local evaluation always works cleanly.
 */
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

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Extract JSON attributes (category, primaryColor, brand, distinguishingKeywords[]) for this lost/found item: ${JSON.stringify({
                  name: payload.name,
                  description: payload.description,
                  color: payload.color,
                  brand: payload.brand,
                })}`,
              },
            ],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API returned status ${response.status}`);
  }

  const data = await response.json();
  return {
    mode: 'gemini-live',
    raw: data,
  };
}
