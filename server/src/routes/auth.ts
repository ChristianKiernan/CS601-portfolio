// POST /api/auth/login { password } → { token, expiresAt }, or 401.
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { ApiError, LoginResponse } from '../../../shared/types.ts';
import { verifyPassword } from '../auth/password.ts';
import { createToken } from '../auth/token.ts';
import { config } from '../config.ts';

// 5 wrong passwords per visitor every 15 minutes; successful sign-ins don't count
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait 15 minutes and try again.' } satisfies ApiError,
});

export const authRouter = Router();

authRouter.post('/login', loginLimiter, async (req, res) => {
  const { adminPasswordHash, tokenSecret } = config;
  if (!adminPasswordHash || !tokenSecret) {
    res.status(503).json({ error: 'Editing is not set up on this server.' } satisfies ApiError);
    return;
  }

  const password: unknown = req.body?.password;
  if (typeof password !== 'string' || !(await verifyPassword(password, adminPasswordHash))) {
    res.status(401).json({ error: 'That password is not correct.' } satisfies ApiError);
    return;
  }

  const { token, expiresAt } = createToken(tokenSecret);
  res.json({ token, expiresAt: expiresAt.toISOString() } satisfies LoginResponse);
});
