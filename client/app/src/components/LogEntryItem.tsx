/*
 * One learning-log entry: date, title, note, tags and an optional link.
 * `actions` (Edit / Delete) is passed in only when the editor is signed in.
 */
import type { ReactNode } from 'react';
import type { LogEntry } from '../../../../shared/types.ts';

const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

// "2025-03-04" → "Mar 4, 2025"; "2026-11" (month only) → "Nov 2026"
function formatLogDate(date: string): string {
  const monthOnly = date.length === 7;
  return (monthOnly ? monthFormat : dayFormat).format(new Date(monthOnly ? `${date}-01` : date));
}

type LogEntryItemProps = {
  entry: LogEntry;
  actions?: ReactNode;
};

export default function LogEntryItem({ entry, actions }: LogEntryItemProps) {
  const { date, title, note, tags, link } = entry;

  return (
    <article className="log-entry">
      <time className="log-date" dateTime={date}>{formatLogDate(date)}</time>
      <div className="log-body">
        <h3>{title}</h3>
        <p>{note}</p>
        <ul className="chip-list" role="list" aria-label="Tags">
          {tags.map((tag) => (
            <li key={tag} className="chip">{tag}</li>
          ))}
        </ul>
        {link && (
          <p className="log-link">
            {/* No space before the arrow: .text-link's hover underline would run under it */}
            <a className="text-link" href={link.href}>
              {link.label}<span aria-hidden="true">→</span>
            </a>
          </p>
        )}
        {actions && <div className="log-actions">{actions}</div>}
      </div>
    </article>
  );
}