// POST /api/auth/login { password } transformed to { token, expiresAt }, or 401.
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
  message: { error: 'Too many attempts. Please wait 15 minutes and try again.' } satisfies ApiError,
});

export const authRouter = Router();

authRouter.post('/login', loginLimiter, async (req, res) => {
  const password: unknown = req.body?.password;
  if (typeof password !== 'string' || !(await verifyPassword(password, config.adminPasswordHash))) {
    res.status(401).json({ error: 'That password is not correct.' } satisfies ApiError);
    return;
  }

  const { token, expiresAt } = createToken(config.tokenSecret);
  res.json({ token, expiresAt: expiresAt.toISOString() } satisfies LoginResponse);
});
