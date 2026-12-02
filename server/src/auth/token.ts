/*
 * Small signed tokens (the same idea as a JWT): "<payload>.<signature>", both base64url.
 * The payload says who and until when; the HMAC signature, made with TOKEN_SECRET,
 * proves the server issued it, so changing the payload breaks the signature.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

const LIFETIME_MS = 2 * 60 * 60 * 1000; // 2 hours

type Payload = { sub: 'admin'; exp: number }; // exp: milliseconds since 1970

const sign = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url');

/**
 * Creates a signed admin token that expires after two hours.
 * @param {string} secret - The signing secret (TOKEN_SECRET).
 * @returns {{ token: string, expiresAt: Date }} The token and when it stops working.
 */
export function createToken(secret: string): { token: string; expiresAt: Date } {
  const payload: Payload = { sub: 'admin', exp: Date.now() + LIFETIME_MS };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return { token: `${data}.${sign(data, secret)}`, expiresAt: new Date(payload.exp) };
}

/**
 * Checks that a token was signed by this server and hasn't expired.
 * @param {string} token - The token from the Authorization header.
 * @param {string} secret - The signing secret (TOKEN_SECRET).
 * @returns {boolean} True only for a valid, unexpired token.
 */
export function verifyToken(token: string, secret: string): boolean {
  const [data, signature] = token.split('.');
  if (!data || !signature) return false;

  const expected = Buffer.from(sign(data, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as Partial<Payload>;
    return payload.sub === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}
