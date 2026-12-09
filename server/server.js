import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '5mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/items', itemRoutes);

app.use((_req, res) => {
  res.status(404).json({ ok: false, message: 'API route not found.' });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Lost & Found Detective API skeleton listening on port ${env.port}`);
});
