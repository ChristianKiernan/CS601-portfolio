/*
 * Learning log: read for everyone, create/edit/delete when signed in.
 * GET    /api/log          → every entry, newest first (?tag=Java filters)
 * POST   /api/log          → create (201 + the new entry; its id is made from the title)
 * PUT    /api/log/:id      → replace an entry's content (200 + the entry, or 404)
 * DELETE /api/log/:id      → delete (204, or 404)
 */
import { Router, type Response } from 'express';
import { validateLogInput, type LogEntryInput } from '../../../shared/logValidation.ts';
import type { ApiError, LogEntry } from '../../../shared/types.ts';
import { requireAuth } from '../auth/requireAuth.ts';
import { query } from '../db/pool.ts';

type LogRow = {
  id: string;
  entry_date: string;
  title: string;
  note: string;
  tags: string[];
  link_label: string | null;
  link_href: string | null;
};

// Database row (snake_case, two link columns) → API shape (LogEntry)
const toLogEntry = (row: LogRow): LogEntry => ({
  id: row.id,
  date: row.entry_date,
  title: row.title,
  note: row.note,
  tags: row.tags,
  ...(row.link_label && row.link_href ? { link: { label: row.link_label, href: row.link_href } } : {}),
});

// The input's values in column order, for INSERT and UPDATE
const columnValues = (e: LogEntryInput) => [e.date, e.title, e.note, e.tags, e.link?.label ?? null, e.link?.href ?? null];

// "Started Harvard's CS50P!" → "started-harvard-s-cs50p"
const slugify = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'entry';

/**
 * Validates a request body as a log entry, sending a 400 response when it is invalid.
 * @param {unknown} body - The request body.
 * @param {Response} res - The response, used to send the 400.
 * @returns {LogEntryInput | null} The cleaned entry, or null when a 400 was sent.
 */
function readInput(body: unknown, res: Response): LogEntryInput | null {
  const result = validateLogInput(body);
  if (!result.ok) {
    res.status(400).json({ error: 'Please fix the highlighted fields.', fields: result.fields } satisfies ApiError);
    return null;
  }
  return result.value;
}

const notFound = (res: Response) => res.status(404).json({ error: 'Entry not found.' } satisfies ApiError);

export const logRouter = Router();

logRouter.get('/', async (req, res) => {
  const tag = typeof req.query.tag === 'string' && req.query.tag.trim() ? req.query.tag.trim() : null;

  // ISO date text sorts correctly; "YYYY-MM" (month only) sorts before that month's days
  const rows = tag
    ? await query<LogRow>('SELECT * FROM log_entries WHERE $1 = ANY(tags) ORDER BY entry_date DESC, created_at DESC', [tag])
    : await query<LogRow>('SELECT * FROM log_entries ORDER BY entry_date DESC, created_at DESC');

  res.json(rows.map(toLogEntry));
});

logRouter.post('/', requireAuth, async (req, res) => {
  const input = readInput(req.body, res);
  if (!input) return;

  /*
   * id from the title; "-2", "-3", ... if that slug is taken. ON CONFLICT DO NOTHING
   * returns no row when the id exists, so the loop tries the next one.
   */
  const base = slugify(input.title);
  for (let n = 1; n <= 50; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    const [row] = await query<LogRow>(
      `INSERT INTO log_entries (id, entry_date, title, note, tags, link_label, link_href)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [id, ...columnValues(input)],
    );
    if (row) {
      res.status(201).json(toLogEntry(row));
      return;
    }
  }
  throw new Error(`No free id for "${base}"`);
});

logRouter.put('/:id', requireAuth, async (req, res) => {
  const input = readInput(req.body, res);
  if (!input) return;

  const [row] = await query<LogRow>(
    `UPDATE log_entries
     SET entry_date = $2, title = $3, note = $4, tags = $5, link_label = $6, link_href = $7
     WHERE id = $1
     RETURNING *`,
    [req.params.id, ...columnValues(input)],
  );
  if (!row) {
    notFound(res);
    return;
  }
  res.json(toLogEntry(row));
});

logRouter.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await query('DELETE FROM log_entries WHERE id = $1 RETURNING id', [req.params.id]);
  if (deleted.length === 0) {
    notFound(res);
    return;
  }
  res.status(204).end();
});
