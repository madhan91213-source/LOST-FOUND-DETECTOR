import { Router } from 'express';
import { sendSuccess } from '../utils/response.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  sendSuccess(res, {
    service: 'lost-and-found-detective-api',
    phase: 'Phase 1 Skeleton',
    integrations: {
      supabaseConfigured: Boolean(env.supabaseUrl),
      geminiConfigured: env.geminiApiKeyConfigured,
    },
  });
});

export default router;
