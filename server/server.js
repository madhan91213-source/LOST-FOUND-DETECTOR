import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { applySecurityHeaders, createRateLimiter } from './utils/security.js';

const app = express();
app.disable('x-powered-by');

const apiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });

// Security headers
app.use((_req, res, next) => {
  applySecurityHeaders(res);
  next();
});

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', apiRateLimiter.middleware);

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Lost & Found Detective API',
    endpoints: [
      'GET /api/health',
      'GET /api/items',
      'POST /api/items/investigate',
      'POST /api/items/assistant',
    ],
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/items', itemRoutes);

app.use((_req, res) => {
  res.status(404).json({ ok: false, message: 'API route not found.' });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Lost & Found Detective API listening on port ${env.port}`);
});
