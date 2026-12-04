// The Express app: middleware, routes and error handling.
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import type { ApiError } from '../../shared/types.ts';
import { config } from './config.ts';
import { query } from './db/pool.ts';
import { authRouter } from './routes/auth.ts';
import { contactRouter } from './routes/contact.ts';
import { logRouter } from './routes/log.ts';
import { projectsRouter } from './routes/projects.ts';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Browsers may only call the API from the site's own origins (set in CORS_ORIGINS)
app.use(cors({ origin: config.corsOrigins }));
app.use(express.json({ limit: '10kb' })); // a contact message is ~2 KB at most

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

// Errors thrown in any route end up here (Express 5 forwards rejected promises too).
// Bad JSON or a too-large body carry their own 4xx status; anything else is a 500.
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status: number = error?.status ?? 500;
  if (status >= 500) console.error(error);
  const message = status >= 500 ? 'Something went wrong on the server.' : 'The request could not be read.';
  res.status(status).json({ error: message } satisfies ApiError); // no internals leaked
};
app.use(errorHandler);
