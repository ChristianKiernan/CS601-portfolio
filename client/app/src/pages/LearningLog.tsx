/*
 * /app/log: learning-log entries, newest first, grouped by year, with a tag filter.
 * This page owns the selected tag and shares it with FilterPanel (modifies it) and
 * the entry list (uses it). When the editor is signed in (AuthContext), it also
 * shows an "Add entry" form and Edit and Delete buttons for each entry.
 */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { LogEntryInput } from '../../../../shared/logValidation.ts';
import type { LogEntry } from '../../../../shared/types.ts';
import { ApiRequestError, createLogEntry, deleteLogEntry, updateLogEntry } from '../api';
import { useAuth } from '../auth/context';
import FilterPanel from '../components/FilterPanel';
import Icon from '../components/Icon';
import LogEntryForm from '../components/LogEntryForm';
import LogEntryItem from '../components/LogEntryItem';
import PageHero from '../components/PageHero';
import ResultsCount from '../components/ResultsCount';
import { API_URL, LOG_URL, isLogList, tagsByUse } from '../data';
import { useFetch } from '../hooks/useFetch';

// Newest first, then grouped by year
function groupByYear(entries: LogEntry[]): [string, LogEntry[]][] {
  const newestFirst = [...entries].sort((a, b) => b.date.localeCompare(a.date)); // ISO dates sort as text
  const groups = new Map<string, LogEntry[]>();
  for (const entry of newestFirst) {
    const year = entry.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }
  return [...groups];
}

// State of what the editor is doing: nothing, adding, or editing one entry
type Mode = { type: 'idle' } | { type: 'adding' } | { type: 'editing'; id: string };

// The result of the last editing action, shown in the editor bar
type Message = { text: string; tone: 'success' | 'error' };

export default function LearningLog() {
  const state = useFetch(LOG_URL, isLogList);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const { session, signOut } = useAuth();
  const [mode, setMode] = useState<Mode>({ type: 'idle' });
  const [message, setMessage] = useState<Message | null>(null);
  const [focusTarget, setFocusTarget] = useState<string | null>(null); // element id to focus after a change
  const statusRef = useRef<HTMLDivElement>(null);
  const canEdit = Boolean(session && API_URL);

  // Move focus once React has rendered the change (e.g. back to the button that opened a form)
  useEffect(() => {
    if (!focusTarget) return;
    const target = focusTarget === 'status' ? statusRef.current : document.getElementById(focusTarget);
    target?.focus();
    setFocusTarget(null);
  }, [focusTarget]);

  // Shows a result message and puts focus on it
  function announce(text: string, tone: Message['tone'] = 'success') {
    setMessage({ text, tone });
    setFocusTarget('status');
  }

  // Opening a form clears the last result, so the bar goes back to "signed in"
  function startMode(next: Mode) {
    setMessage(null);
    setMode(next);
  }

  /**
   * Runs an API change with the session token, then refreshes the list and announces the result.
   * @param {(token: string) => Promise<unknown>} change - The API call to make.
   * @param {string} doneMessage - The message to announce when it succeeds.
   * @returns {Promise<void>} Resolves when done; rethrows errors other than an expired session.
   */
  async function withToken(change: (token: string) => Promise<unknown>, doneMessage: string) {
    try {
      await change(session!.token);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        signOut();
        setMode({ type: 'idle' });
        announce('Your session expired, so nothing was saved. Sign in again to keep editing.', 'error');
        return;
      }
      throw error; // the form shows field errors and other failures
    }
    state.reload(); // keeps showing the old list until the new one arrives
    setMode({ type: 'idle' });
    announce(doneMessage);
  }

  const createEntry = (input: LogEntryInput) =>
    withToken((token) => createLogEntry(token, input), `Added “${input.title}”.`);

  const updateEntry = (id: string) => (input: LogEntryInput) =>
    withToken((token) => updateLogEntry(token, id, input), `Saved “${input.title}”.`);

  async function deleteEntry(entry: LogEntry) {
    if (!window.confirm(`Delete “${entry.title}”? This can't be undone.`)) return;
    try {
      await withToken((token) => deleteLogEntry(token, entry.id), `Deleted “${entry.title}”.`);
    } catch (error) {
      announce(error instanceof Error ? `Couldn't delete: ${error.message}` : "Couldn't delete the entry.", 'error');
    }
  }

  // Back to the top: scroll up and put focus on the page heading
  function backToTop(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    window.scrollTo({ top: 0 });
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }

  function cancel() {
    const opener = mode.type === 'editing' ? `edit-${mode.id}` : 'add-entry';
    setMode({ type: 'idle' });
    setFocusTarget(opener);
  }

  /*
   * One bar for editing: the last result (with role="status", focused after each
   * action so screen readers read it), or "signed in" when there's nothing new.
   * It stays after signing out or an expired session so that message still shows.
   */
  const editorBar = (canEdit || message) && (
    <div className="editor-bar">
      <div className="editor-status" role="status" tabIndex={-1} ref={statusRef}>
        {message && (
          <p className={`alert alert-${message.tone}`}>
            {message.tone === 'success' && <Icon id="check" className="icon alert-icon" />}
            {message.text}
          </p>
        )}
      </div>
      {canEdit && !message && <p>You're signed in as the editor.</p>}
      {canEdit && (
        <div className="form-actions">
          <button
            type="button"
            id="add-entry"
            className="button"
            onClick={() => startMode({ type: 'adding' })}
            disabled={mode.type === 'adding'}
          >
            Add entry
          </button>
          <button type="button" className="button button-secondary" onClick={() => { signOut(); setMode({ type: 'idle' }); announce('Signed out.'); }}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );

  let content;
  if (state.status === 'loading') {
    content = <p role="status">Loading entries…</p>;
  } else if (state.status === 'error') {
    content = <p className="error-text">Sorry, the learning log couldn't load. Please try again later.</p>;
  } else {
    const entries = state.data;
    const shown = selectedTag ? entries.filter((entry) => entry.tags.includes(selectedTag)) : entries;

    content = (
      <>
        {canEdit && mode.type === 'adding' && (
          <LogEntryForm headingLevel={2} onSave={createEntry} onCancel={cancel} />
        )}

        <FilterPanel tags={tagsByUse(entries)} selected={selectedTag} onSelect={setSelectedTag} />
        <ResultsCount shown={shown.length} total={entries.length} noun="entries" tag={selectedTag} />

        {shown.length === 0 ? (
          <p>No entries with that tag yet.</p>
        ) : (
          // One ribbon card per year; .tone-cycle gives each year its own ribbon color
          <div className="log-years tone-cycle">
            {groupByYear(shown).map(([year, yearEntries]) => (
              <section key={year} className="log-year ribbon-card" aria-labelledby={`year-${year}`}>
                <h2 className="ribbon" id={`year-${year}`}>{year}</h2>
                <ol className="log-list" role="list">
                  {yearEntries.map((entry) => (
                    <li key={entry.id}>
                      {canEdit && mode.type === 'editing' && mode.id === entry.id ? (
                        <LogEntryForm entry={entry} headingLevel={3} onSave={updateEntry(entry.id)} onCancel={cancel} />
                      ) : (
                        <LogEntryItem
                          entry={entry}
                          actions={canEdit && (
                            <>
                              <button
                                type="button"
                                id={`edit-${entry.id}`}
                                className="button button-secondary button-small"
                                onClick={() => startMode({ type: 'editing', id: entry.id })}
                              >
                                Edit<span className="visually-hidden"> “{entry.title}”</span>
                              </button>
                              <button
                                type="button"
                                className="button button-secondary button-small button-danger"
                                onClick={() => deleteEntry(entry)}
                              >
                                Delete<span className="visually-hidden"> “{entry.title}”</span>
                              </button>
                            </>
                          )}
                        />
                      )}
                    </li>
                ))}
              </ol>
            </section>
            ))}
          </div>
        )}

        {shown.length > 0 && (
          <p className="log-top">
            <a className="text-link text-link-top" href="#page-title" onClick={backToTop}>
              Back to the top<span aria-hidden="true">↑</span>
            </a>
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <PageHero title="Learning Log">
        What I've been learning, and when. Newest first.
      </PageHero>
      <div className="container app-page log-page">
        {editorBar}
        {content}
      </div>
    </>
  );
}