import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '2mb' }));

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
