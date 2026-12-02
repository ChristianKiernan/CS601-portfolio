/*
 * Settings from environment variables (.env locally, the host's dashboard in production).
 * Fails fast with a clear message instead of a confusing error later.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy server/.env.example to server/.env and fill it in.`);
  }
  return value;
}

export const config = {
  databaseUrl: required('DATABASE_URL'),
  port: Number(process.env.PORT ?? 3000),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  /*
   * Editing the learning log (npm run set-password fills both in). Without them the
   * public routes still work; sign-in and edits answer 503.
   */
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || null,
  tokenSecret: process.env.TOKEN_SECRET || null,
};
