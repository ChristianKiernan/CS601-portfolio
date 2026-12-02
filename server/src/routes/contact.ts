/*
 * POST /api/contact → validates and stores a message.
 * 201 on success, 400 with per-field errors, 429 when sending too often.
 */
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { ApiError } from '../../../shared/types.ts';
import { query } from '../db/pool.ts';
import { validateContact } from '../validation.ts';

// At most 5 messages per visitor (IP address) every 15 minutes
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many messages. Please try again in 15 minutes.' } satisfies ApiError,
});

export const contactRouter = Router();

contactRouter.post('/', contactLimiter, async (req, res) => {
  const result = validateContact(req.body);

  if (!result.ok) {
    res.status(400).json({ error: 'Please fix the highlighted fields.', fields: result.fields } satisfies ApiError);
    return;
  }

  // Honeypot filled in: a bot. Answer as if it worked so it doesn't retry, but store nothing.
  if (!result.isSpam) {
    const { name, email, message } = result.value;
    await query('INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)', [name, email, message]);
  }

  res.status(201).json({ ok: true });
});
