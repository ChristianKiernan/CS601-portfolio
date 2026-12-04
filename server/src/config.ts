// Settings from environment variables (.env locally, the host's dashboard in production).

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
  // Both written by npm run set-password
  adminPasswordHash: required('ADMIN_PASSWORD_HASH'),
  tokenSecret: required('TOKEN_SECRET'),
};
