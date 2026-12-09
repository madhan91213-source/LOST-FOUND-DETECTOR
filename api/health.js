export default function handler(_req, res) {
  res.status(200).json({
    ok: true,
    data: {
      service: 'lost-and-found-detective-api',
      runtime: 'vercel-serverless',
      integrations: {
        supabaseConfigured: Boolean(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      },
    },
  });
}
