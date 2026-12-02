/*
 * Add / edit form for a learning-log entry. A controlled form: every field's value
 * lives in React state, so the form can be pre-filled for editing, the note shows a
 * live character count, and the values are validated with the same rules as the API.
 */
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { LOG_LIMITS, validateLogInput, type LogEntryInput, type LogField, type LogFieldErrors } from '../../../../shared/logValidation.ts';
import type { LogEntry } from '../../../../shared/types.ts';
import { ApiRequestError } from '../api';

type Values = {
  date: string; // always YYYY-MM-DD in the date input
  monthOnly: boolean;
  title: string;
  note: string;
  tags: string; // comma-separated in the form, an array in the entry
  linkLabel: string;
  linkHref: string;
};

const today = () => new Date().toISOString().slice(0, 10);

function toValues(entry?: LogEntry): Values {
  if (!entry) return { date: today(), monthOnly: false, title: '', note: '', tags: '', linkLabel: '', linkHref: '' };
  const monthOnly = entry.date.length === 7;
  return {
    date: monthOnly ? `${entry.date}-01` : entry.date,
    monthOnly,
    title: entry.title,
    note: entry.note,
    tags: entry.tags.join(', '),
    linkLabel: entry.link?.label ?? '',
    linkHref: entry.link?.href ?? '',
  };
}

function toInput(values: Values): LogEntryInput {
  return {
    date: values.monthOnly ? values.date.slice(0, 7) : values.date,
    title: values.title,
    note: values.note,
    tags: values.tags.split(','),
    ...(values.linkLabel.trim() || values.linkHref.trim() ? { link: { label: values.linkLabel, href: values.linkHref } } : {}),
  };
}

// Form order, for focusing the first field with an error
const FIELD_ORDER: LogField[] = ['date', 'title', 'note', 'tags', 'linkLabel', 'linkHref'];

type LogEntryFormProps = {
  entry?: LogEntry; // given = edit, missing = add
  headingLevel: 2 | 3;
  onSave: (input: LogEntryInput) => Promise<void>; // throws ApiRequestError on failure
  onCancel: () => void;
};

export default function LogEntryForm({ entry, headingLevel, onSave, onCancel }: LogEntryFormProps) {
  const [values, setValues] = useState<Values>(() => toValues(entry));
  const [errors, setErrors] = useState<LogFieldErrors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId(); // unique ids, so several forms could never clash
  const fieldId = (field: string) => `${id}-${field}`;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  // Start typing right away: focus the first field when the form opens
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('input, textarea')?.focus();
  }, []);

  // One change handler for every field, using the input's name (and checked for the checkbox)
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value, type } = event.target;
    const next = type === 'checkbox' ? (event.target as HTMLInputElement).checked : value;
    setValues((current) => ({ ...current, [name]: next }));
  }

  function showErrors(fields: LogFieldErrors) {
    setErrors(fields);
    const first = FIELD_ORDER.find((field) => fields[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    const result = validateLogInput(toInput(values));
    if (!result.ok) {
      showErrors(result.fields);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await onSave(result.value);
    } catch (error) {
      if (error instanceof ApiRequestError && error.fields) showErrors(error.fields as LogFieldErrors);
      else setFormError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  const hints: Partial<Record<LogField, string>> = {
    note: `${values.note.trim().length} / ${LOG_LIMITS.note}`,
    tags: `Separate with commas, up to ${LOG_LIMITS.tags}.`,
    linkHref: 'Optional. https://… or a site path like /CS601-portfolio/journey.html',
  };

  /*
   * Shared props for one field: id, name, value, onChange, and the error/hint wiring
   * (aria-describedby makes screen readers read the error and hint with the field)
   */
  const bind = (field: LogField) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    onChange: handleChange,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby':
      [errors[field] && fieldId(`${field}-error`), hints[field] && fieldId(`${field}-hint`)].filter(Boolean).join(' ') || undefined,
  });

  // Plain helpers (not components), so React doesn't recreate them on every keystroke
  const errorText = (field: LogField) =>
    errors[field] ? <p className="field-error" id={fieldId(`${field}-error`)}>{errors[field]}</p> : null;
  const hint = (field: LogField) => <span className="field-hint" id={fieldId(`${field}-hint`)}>{hints[field]}</span>;

  return (
    <form ref={formRef} className="card card-static log-form" onSubmit={handleSubmit} noValidate aria-labelledby={fieldId('heading')}>
      <Heading id={fieldId('heading')}>{entry ? `Edit “${entry.title}”` : 'New entry'}</Heading>

      <div className="field-row">
        <div className="field">
          <label htmlFor={fieldId('date')}>Date</label>
          <input type="date" required {...bind('date')} />
          {errorText('date')}
        </div>
        <div className="checkbox-field">
          <input type="checkbox" id={fieldId('monthOnly')} name="monthOnly" checked={values.monthOnly} onChange={handleChange} />
          <label htmlFor={fieldId('monthOnly')}>Show the month only</label>
        </div>
      </div>

      <div className="field">
        <label htmlFor={fieldId('title')}>Title</label>
        <input type="text" required maxLength={LOG_LIMITS.title} {...bind('title')} />
        {errorText('title')}
      </div>

      <div className="field">
        <div className="field-header">
          <label htmlFor={fieldId('note')}>Note</label>
          {hint('note')}
        </div>
        <textarea rows={3} required maxLength={LOG_LIMITS.note} {...bind('note')} />
        {errorText('note')}
      </div>

      <div className="field">
        <div className="field-header">
          <label htmlFor={fieldId('tags')}>Tags</label>
          {hint('tags')}
        </div>
        <input type="text" {...bind('tags')} />
        {errorText('tags')}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor={fieldId('linkLabel')}>Link text</label>
          <input type="text" maxLength={LOG_LIMITS.linkLabel} {...bind('linkLabel')} />
          {errorText('linkLabel')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('linkHref')}>Link address</label>
          <input type="text" maxLength={LOG_LIMITS.linkHref} {...bind('linkHref')} />
          {hint('linkHref')}
          {errorText('linkHref')}
        </div>
      </div>

      {formError && <p className="field-error" role="alert">{formError}</p>}

      <div className="form-actions">
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Saving…' : entry ? 'Save changes' : 'Add entry'}
        </button>
        <button type="button" className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}
