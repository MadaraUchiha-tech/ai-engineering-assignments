import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './db.js';
import { router } from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '..', 'client', 'dist');

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '200kb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', router);
  app.use(express.static(clientDist));
  // eslint-disable-next-line no-unused-vars
  app.use((error, _req, res, _next) => {
    console.error('[server error]', error);
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}

const isMain = process.argv[1] && process.argv[1].endsWith('index.js');
if (isMain) {
  const port = Number(process.env.PORT || 8083);
  await connectDatabase();
  createApp().listen(port, () => console.log(`Project review API listening on http://localhost:${port}`));
}
