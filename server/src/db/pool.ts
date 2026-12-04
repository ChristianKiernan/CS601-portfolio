/*
 * One shared connection pool. Every query uses $1, $2... placeholders: values are sent
 * separately from the SQL to avoid SQL injection
 */
import pg from 'pg';
import { config } from '../config.ts';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl, // Neon's URL includes sslmode=verify-full
  max: 5, // small: limited connections
});

/**
 * Runs a parameterized query.
 * @param {string} sql - The SQL, with $1, $2... placeholders.
 * @param {unknown[]} params - The values for the placeholders.
 * @returns {Promise<Row[]>} The result rows.
 */
export async function query<Row extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<Row[]> {
  const result = await pool.query<Row>(sql, params);
  return result.rows;
}
