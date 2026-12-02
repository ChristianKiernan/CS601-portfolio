/*
 * /app/log: learning-log entries, newest first, grouped by year, with a tag filter.
 * This page owns the selected tag and shares it with FilterPanel (changes it) and
 * the entry list (uses it). When the editor is signed in (AuthContext), it also
 * shows an "Add entry" form and Edit / Delete buttons on every entry.
 */
import { useEffect, useRef, useState } from 'react';
import type { LogEntryInput } from '../../../../shared/logValidation.ts';
import type { LogEntry } from '../../../../shared/types.ts';
import { ApiRequestError, api } from '../api';
import { useAuth } from '../auth/context';
import FilterPanel from '../components/FilterPanel';
import LogEntryForm from '../components/LogEntryForm';
import LogEntryItem from '../components/LogEntryItem';
import PageHero from '../components/PageHero';
import ResultsCount from '../components/ResultsCount';
import { LOG_URL, isLogList, tagsByUse } from '../data';
import { invalidate, useFetch } from '../hooks/useFetch';

// Newest first, then grouped by year: [["2026", [...]], ["2025", [...]], ...]
function groupByYear(entries: LogEntry[]): [string, LogEntry[]][] {
  const newestFirst = [...entries].sort((a, b) => b.date.localeCompare(a.date)); // ISO dates sort as text
  const groups = new Map<string, LogEntry[]>();
  for (const entry of newestFirst) {
    const year = entry.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }
  return [...groups];
}

// What the editor is doing: nothing, adding, or editing one entry
type Mode = { type: 'idle' } | { type: 'adding' } | { type: 'editing'; id: string };

export default function LearningLog() {
  const state = useFetch(LOG_URL, isLogList);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const { session, signOut } = useAuth();
  const [mode, setMode] = useState<Mode>({ type: 'idle' });
  const [message, setMessage] = useState('');
  const [focusTarget, setFocusTarget] = useState<string | null>(null); // element id to focus after a change
  const statusRef = useRef<HTMLParagraphElement>(null);
  const canEdit = Boolean(session && api);

  // Move focus once React has rendered the change (e.g. back to the button that opened a form)
  useEffect(() => {
    if (!focusTarget) return;
    const target = focusTarget === 'status' ? statusRef.current : document.getElementById(focusTarget);
    target?.focus();
    setFocusTarget(null);
  }, [focusTarget]);

  // Shows a result message (read out by screen readers) and puts focus on it
  function announce(text: string) {
    setMessage(text);
    setFocusTarget('status');
  }

  /**
   * Runs an API change with the session token, then refreshes the list and announces the result.
   * @param {(token: string) => Promise<unknown>} change - The API call to make.
   * @param {string} doneMessage - The message to announce when it succeeds.
   * @returns {Promise<void>} Resolves when done; rethrows errors other than an expired session.
   */
  async function withToken(change: (token: string) => Promise<unknown>, doneMessage: string) {
    if (!session || !api) return;
    try {
      await change(session.token);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        signOut();
        setMode({ type: 'idle' });
        announce('Your session expired, so nothing was saved. Sign in again to keep editing.');
        return;
      }
      throw error; // the form shows field errors and other failures
    }
    invalidate(LOG_URL); // refetch the list (keeps showing the old one until the new arrives)
    setMode({ type: 'idle' });
    announce(doneMessage);
  }

  const createEntry = (input: LogEntryInput) =>
    withToken((token) => api!.createLogEntry(token, input), `Added “${input.title}”.`);

  const updateEntry = (id: string) => (input: LogEntryInput) =>
    withToken((token) => api!.updateLogEntry(token, id, input), `Saved “${input.title}”.`);

  async function deleteEntry(entry: LogEntry) {
    if (!window.confirm(`Delete “${entry.title}”? This can't be undone.`)) return;
    try {
      await withToken((token) => api!.deleteLogEntry(token, entry.id), `Deleted “${entry.title}”.`);
    } catch (error) {
      announce(error instanceof Error ? `Couldn't delete: ${error.message}` : "Couldn't delete the entry.");
    }
  }

  function cancel() {
    const opener = mode.type === 'editing' ? `edit-${mode.id}` : 'add-entry';
    setMode({ type: 'idle' });
    setFocusTarget(opener);
  }

  const editorBar = canEdit && (
    <div className="editor-bar">
      <p>You're signed in as the editor.</p>
      <div className="form-actions">
        <button
          type="button"
          id="add-entry"
          className="button"
          onClick={() => setMode({ type: 'adding' })}
          disabled={mode.type === 'adding'}
        >
          Add entry
        </button>
        <button type="button" className="button button-secondary" onClick={() => { signOut(); setMode({ type: 'idle' }); announce('Signed out.'); }}>
          Sign out
        </button>
      </div>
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
                                onClick={() => setMode({ type: 'editing', id: entry.id })}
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
        {/* Results of editing actions; focused after each one so screen readers read it */}
        <p className="editor-status" role="status" tabIndex={-1} ref={statusRef}>{message}</p>
        {content}
      </div>
    </>
  );
}