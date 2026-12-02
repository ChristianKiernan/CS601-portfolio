/*
 * npm run db:setup: creates the tables, then loads data from the front end's JSON files.
 * Safe to re-run. Projects are upserted by id (edit projects.json, re-run, done).
 * The learning log is only loaded into an EMPTY table: once it's edited on the site,
 * the database is the real copy, and re-running must not undo edits or revive deleted entries.
 * Contact messages are never touched.
 */
import { readFile } from 'node:fs/promises';
import type { LogEntry, Project } from '../../../shared/types.ts';
import { pool } from './pool.ts';

const dataFile = (name: string) => new URL(`../../../client/public/data/${name}`, import.meta.url);
const readJson = async <T>(name: string): Promise<T> => JSON.parse(await readFile(dataFile(name), 'utf8')) as T;

const client = await pool.connect();
try {
  await client.query('BEGIN'); // all or nothing

  await client.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));

  const projects = await readJson<Project[]>('projects.json');
  for (const [position, p] of projects.entries()) {
    await client.query(
      `INSERT INTO projects (id, title, kind, summary, tags, tech, highlights, repo, image, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title, kind = EXCLUDED.kind, summary = EXCLUDED.summary, tags = EXCLUDED.tags,
         tech = EXCLUDED.tech, highlights = EXCLUDED.highlights, repo = EXCLUDED.repo, image = EXCLUDED.image,
         position = EXCLUDED.position`,
      [p.id, p.title, p.kind, p.summary, p.tags, p.tech, p.highlights, p.repo, p.image ?? null, position],
    );
  }

  const { rows: [{ count }] } = await client.query<{ count: number }>('SELECT count(*)::int AS count FROM log_entries');
  let logNote = `${count} log entries kept (edit them on the site)`;
  if (count === 0) {
    const entries = await readJson<LogEntry[]>('learning-log.json');
    for (const e of entries) {
      await client.query(
        `INSERT INTO log_entries (id, entry_date, title, note, tags, link_label, link_href)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [e.id, e.date, e.title, e.note, e.tags, e.link?.label ?? null, e.link?.href ?? null],
      );
    }
    logNote = `${entries.length} log entries loaded`;
  }

  await client.query('COMMIT');
  console.log(`Database ready: ${projects.length} projects, ${logNote}.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Setup failed, nothing was changed:', error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
