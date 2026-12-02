/*
 * Rules for a learning-log entry, used by both the React form (instant feedback)
 * and the API.
 */
import type { LogEntry } from './types.ts';

// What the form sends: an entry without its id (the server makes the id from the title)
export type LogEntryInput = Omit<LogEntry, 'id'>;

export type LogField = 'date' | 'title' | 'note' | 'tags' | 'linkLabel' | 'linkHref';
export type LogFieldErrors = Partial<Record<LogField, string>>;
export type LogValidation = { ok: true; value: LogEntryInput } | { ok: false; fields: LogFieldErrors };

export const LOG_LIMITS = { title: 120, note: 600, tags: 6, tag: 30, linkLabel: 60, linkHref: 300 } as const;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

// "2025-05-12" or "2025-05", and a real calendar date (no Feb 30)
function isValidLogDate(date: string): boolean {
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(date)) return false;
  const full = date.length === 7 ? `${date}-01` : date;
  const parsed = new Date(`${full}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === full;
}

// Only http(s) addresses or paths on this site: blocks "javascript:" and other unsafe links
function isSafeHref(href: string): boolean {
  if (href.startsWith('/')) return !href.startsWith('//'); // "//evil.com" would leave the site
  try {
    const url = new URL(href);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

// Trims tags, drops empty ones and removes duplicates (any case), then checks the limits
function checkTags(value: unknown): { tags: string[]; error?: string } {
  if (!Array.isArray(value) || value.some((tag) => typeof tag !== 'string')) {
    return { tags: [], error: 'Tags must be a list of words.' };
  }
  const seen = new Set<string>();
  const tags = (value as string[])
    .map((tag) => tag.trim())
    .filter((tag) => tag && !seen.has(tag.toLowerCase()) && seen.add(tag.toLowerCase()));

  if (tags.length > LOG_LIMITS.tags) return { tags, error: `Use at most ${LOG_LIMITS.tags} tags.` };
  if (tags.some((tag) => tag.length > LOG_LIMITS.tag)) {
    return { tags, error: `Keep each tag under ${LOG_LIMITS.tag} characters.` };
  }
  return { tags };
}

// The link is optional, but needs both parts
function checkLink(label: string, href: string): LogFieldErrors {
  const fields: LogFieldErrors = {};
  if (!label && !href) return fields;

  if (!label) fields.linkLabel = 'Add the link text, or clear the address.';
  else if (label.length > LOG_LIMITS.linkLabel) fields.linkLabel = `Keep the link text under ${LOG_LIMITS.linkLabel} characters.`;

  if (!href) fields.linkHref = 'Add the link address, or clear the text.';
  else if (href.length > LOG_LIMITS.linkHref || !isSafeHref(href)) {
    fields.linkHref = 'Use a full https:// address, or a path on this site starting with /.';
  }
  return fields;
}

/**
 * Validates and cleans a learning-log entry from the form or a request body.
 * @param {unknown} body - The untrusted input.
 * @returns {LogValidation} The cleaned entry, or one error message per invalid field.
 */
export function validateLogInput(body: unknown): LogValidation {
  const input = isRecord(body) ? body : {};
  const date = text(input.date);
  const title = text(input.title);
  const note = text(input.note);
  const link = isRecord(input.link) ? input.link : {};
  const linkLabel = text(link.label);
  const linkHref = text(link.href);
  const { tags, error: tagsError } = checkTags(input.tags);

  const fields: LogFieldErrors = checkLink(linkLabel, linkHref);
  if (!isValidLogDate(date)) fields.date = 'Enter a real date (YYYY-MM-DD), or a month (YYYY-MM).';
  if (!title || title.length > LOG_LIMITS.title) fields.title = `Enter a title (up to ${LOG_LIMITS.title} characters).`;
  if (!note || note.length > LOG_LIMITS.note) fields.note = `Enter a note (up to ${LOG_LIMITS.note} characters).`;
  if (tagsError) fields.tags = tagsError;

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    value: { date, title, note, tags, ...(linkLabel && linkHref ? { link: { label: linkLabel, href: linkHref } } : {}) },
  };
}
