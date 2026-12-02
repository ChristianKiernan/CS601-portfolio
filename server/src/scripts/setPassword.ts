/*
 * npm run set-password: asks for the editing password (typed input is hidden),
 * then writes its scrypt hash to server/.env as ADMIN_PASSWORD_HASH, and creates a
 * random TOKEN_SECRET if there isn't one. The password itself is never stored.
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { hashPassword } from '../auth/password.ts';

const ENV_FILE = new URL('../../.env', import.meta.url);
const MIN_LENGTH = 12;

/**
 * Reads one line from the terminal without echoing it.
 * @param {string} question - The prompt to show.
 * @returns {Promise<string>} The typed line; rejects on Ctrl+C or when not run in a terminal.
 */
function askHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) throw new Error('Run this in a terminal (it needs to read your password).');
  stdout.write(question);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  return new Promise((resolve, reject) => {
    let input = '';
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          stdout.write('\n');
          resolve(input);
          return;
        }
        if (char === '\u0003') { // Ctrl+C
          stdin.setRawMode(false);
          reject(new Error('Cancelled.'));
          return;
        }
        if (char === '\u007f' || char === '\b') input = input.slice(0, -1); // Backspace
        else input += char;
      }
    };
    stdin.on('data', onData);
  });
}

// Sets KEY=value in the .env text, replacing an existing line or adding one
function setVariable(env: string, key: string, value: string): string {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, 'm');
  return pattern.test(env) ? env.replace(pattern, line) : `${env.trimEnd()}\n${line}\n`;
}

try {
  if (!existsSync(ENV_FILE)) throw new Error('server/.env not found. Copy .env.example to .env first.');

  const password = await askHidden(`New editing password (at least ${MIN_LENGTH} characters): `);
  if (password.length < MIN_LENGTH) throw new Error(`Too short: use at least ${MIN_LENGTH} characters.`);
  if ((await askHidden('Type it again: ')) !== password) throw new Error("The two entries don't match.");

  let env = readFileSync(ENV_FILE, 'utf8');
  env = setVariable(env, 'ADMIN_PASSWORD_HASH', await hashPassword(password));
  if (!/^TOKEN_SECRET=.+$/m.test(env)) env = setVariable(env, 'TOKEN_SECRET', randomBytes(32).toString('hex'));
  writeFileSync(ENV_FILE, env);

  console.log('Saved to server/.env. Restart the API to use the new password.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
