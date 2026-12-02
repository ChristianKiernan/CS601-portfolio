// Middleware for routes that change data: needs "Authorization: Bearer <token>".
import type { RequestHandler } from 'express';
import type { ApiError } from '../../../shared/types.ts';
import { config } from '../config.ts';
import { verifyToken } from './token.ts';

export const requireAuth: RequestHandler = (req, res, next) => {
  if (!config.tokenSecret) {
    res.status(503).json({ error: 'Editing is not set up on this server.' } satisfies ApiError);
    return;
  }
  const token = req.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token || !verifyToken(token, config.tokenSecret)) {
    res.status(401).json({ error: 'Please sign in again.' } satisfies ApiError);
    return;
  }
  next();
};
