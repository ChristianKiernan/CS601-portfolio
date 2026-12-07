/*
 * Server-side check of the contact form. Same rules as client/src/contact-form.js,
 * (since users could theoretically skip the browser, and POST to the API directly).
 */
import type { ContactRequest } from '../../shared/types.ts';

const MESSAGE_MIN = 20;
const MESSAGE_MAX = 2000;
const NAME_MAX = 100;
const EMAIL_MAX = 254;

// Email pattern from the HTML Living Standard (same as the form), plus a dot in the domain
// https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address
const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const TWO_LETTERS_PATTERN = /\p{L}.*\p{L}/u; // two letters in any alphabet

type FieldErrors = Partial<Record<keyof ContactRequest, string>>;

type ContactValidation =
  | { ok: true; value: Required<Omit<ContactRequest, 'website'>>; isSpam: boolean }
  | { ok: false; fields: FieldErrors };

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/**
 * Validates and cleans a contact form submission.
 * @param {unknown} body - The untrusted request body.
 * @returns {ContactValidation} The cleaned message (flagged as spam when the honeypot is filled), or one error per invalid field.
 */
export function validateContact(body: unknown): ContactValidation {
  const input = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const name = text(input.name);
  const email = text(input.email);
  const message = text(input.message);
  const fields: FieldErrors = {};

  if (!TWO_LETTERS_PATTERN.test(name) || name.length > NAME_MAX) {
    fields.name = `Please enter a name with at least two letters (up to ${NAME_MAX} characters).`;
  }
  if (!EMAIL_PATTERN.test(email) || email.length > EMAIL_MAX) {
    fields.email = 'Enter a valid email address (e.g. name@example.com).';
  }
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    fields.message = `Your message needs ${MESSAGE_MIN}–${MESSAGE_MAX} characters.`;
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value: { name, email, message }, isSpam: text(input.website) !== '' };
}
