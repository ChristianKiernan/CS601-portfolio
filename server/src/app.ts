/*
 * The Express app: middleware, routes and error handling. Kept apart from index.ts
 * (which starts the server) so it could be tested without opening a port.
 */
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { ApiError } from '../../shared/types.ts';
import { config } from './config.ts';
import { query } from './db/pool.ts';
import { authRouter } from './routes/auth.ts';
import { contactRouter } from './routes/contact.ts';
import { logRouter } from './routes/log.ts';
import { projectsRouter } from './routes/projects.ts';

export const app = express();

app.disable('x-powered-by'); // don't advertise the framework
app.set('trust proxy', 1); // behind the host's proxy: rate-limit by the visitor's IP, not the proxy's

// Browsers may only call the API from the site's own origins (set in CORS_ORIGINS)
app.use(cors({ origin: config.corsOrigins }));
app.use(express.json({ limit: '10kb' })); // a contact message is ~2 KB at most

// A general limit on every route: 300 requests per visitor every 15 minutes
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));

// Health check for the host (and for waking a sleeping free instance); also checks the database
app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/log', logRouter);
app.use('/api/contact', contactRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found.' } satisfies ApiError);
});

// Errors thrown in any route end up here (Express 5 forwards rejected promises too)
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'The request body is not valid JSON.' } satisfies ApiError);
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'The request is too large.' } satisfies ApiError);
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' } satisfies ApiError); // no internals leaked
};
app.use(errorHandler);
