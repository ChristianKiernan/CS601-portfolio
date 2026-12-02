/*
 * Password hashing with scrypt (built into Node). The password itself is never stored:
 * only "scrypt:<salt>:<hash>" in ADMIN_PASSWORD_HASH. scrypt is deliberately slow, so
 * guessing passwords from a leaked hash is expensive.
 */
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;
const KEY_LENGTH = 64;

/**
 * Hashes a password with a new random salt.
 * @param {string} password - The plain-text password.
 * @returns {Promise<string>} The hash as "scrypt:<salt>:<hash>" (hex).
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16); // a random salt per hash: equal passwords get different hashes
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

/**
 * Checks a password against a stored hash.
 * @param {string} password - The password that was typed in.
 * @param {string} stored - The stored hash, as made by hashPassword.
 * @returns {Promise<boolean>} True when the password matches.
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split(':');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected); // same time whether 1 or 63 bytes match
}
