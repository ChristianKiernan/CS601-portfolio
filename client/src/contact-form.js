const MESSAGE_MIN = 20;
const MESSAGE_MAX = 2000;
const EMAIL_ADDRESS = 'clkiernan1@gmail.com';

// VITE_API_URL is the API's address. Without it the request fails and the email fallback shows
const CONTACT_ENDPOINT = `${import.meta.env.VITE_API_URL ?? ''}/api/contact`;
const REQUEST_TIMEOUT_MS = 15000; // Free API hosts can take a while to wake up

// Email pattern from the HTML Living Standard, plus a dot in the domain (same as the server)
// https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address
const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const TWO_LETTERS_PATTERN = /\p{L}.*\p{L}/u; // two letters in any alphabet

const bostonFormatter = new Intl.DateTimeFormat('en-US', {
    timeStyle: 'short',
    timeZone: 'America/New_York',
});

// DOM references
const form = document.getElementById('contact-form');
const messageInput = document.getElementById('message');
const messageCount = document.getElementById('message-count');
const sendButton = document.getElementById('send-button');
const honeypot = document.getElementById('form-website');
const status = document.getElementById('form-status');
const bostonTime = document.getElementById('boston-time');

// Validators - each one takes a trimmed value and returns an error message, or '' if valid.
const validateName = (value) =>
    TWO_LETTERS_PATTERN.test(value) ? '' : 'Please enter at least two letters for your name.';

const validateEmail = (value) =>
    EMAIL_PATTERN.test(value)
        ? ''
        : 'Enter a valid email address (e.g. name@example.com).';

function validateMessage(value) {
    if (value.length < MESSAGE_MIN) {
        return `Please include at least ${MESSAGE_MIN} characters in your message.`;
    }
    if (value.length > MESSAGE_MAX) {
        return `Please keep your message to ${MESSAGE_MAX} characters or fewer.`;
    }
    return '';
}

// One entry per validated field: its input, its error <p> and its validator.
const fields = [
    { input: document.getElementById('name'),  error: document.getElementById('name-error'),  validate: validateName },
    { input: document.getElementById('email'), error: document.getElementById('email-error'), validate: validateEmail },
    { input: messageInput,                     error: document.getElementById('message-error'), validate: validateMessage },
];

// UI helpers
function showError(field, message) {
    field.input.setAttribute('aria-invalid', 'true');
    field.error.textContent = message;
    field.error.hidden = false;
}

function clearError(field) {
    field.input.removeAttribute('aria-invalid');
    field.error.textContent = ''; // empty, so aria-describedby never reads a stale error
    field.error.hidden = true;
}

// Validates one field, shows or clears its error, and returns true if it's valid
function checkField(field) {
    const message = field.validate(field.input.value.trim());
    if (message) {
        showError(field, message);
    } else {
        clearError(field);
    }
    return message === '';
}

function updateMessageCount() {
    messageCount.textContent = `${messageInput.value.trim().length} / ${MESSAGE_MAX}`;
}

function setSending(isSending) {
    sendButton.disabled = isSending;
    sendButton.textContent = isSending ? 'Sending…' : 'Send';
}

// Green circle with a check mark from the icon sprite (decorative)
function createCheckBadge() {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon alert-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `${import.meta.env.BASE_URL}icons.svg#check`);
    svg.append(use);
    return svg;
}

// "Back to the home page" link, shown under the result whether it was sent or not
function createHomeLink() {
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '←';
    const link = document.createElement('a');
    link.className = 'text-link text-link-back';
    link.href = import.meta.env.BASE_URL;
    link.append(arrow, 'Back to the home page');
    const paragraph = document.createElement('p');
    paragraph.className = 'form-status-link';
    paragraph.append(link);
    return paragraph;
}

// Replaces the form with a thank-you message
function showSuccess(name) {
    const heading = document.createElement('h2');
    heading.textContent = `Thanks, ${name}!`;
    const text = document.createElement('p');
    text.textContent = "Your message is on its way. I'll reply by email soon.";

    form.hidden = true;
    status.className = 'form-status alert alert-success form-status-success';
    status.replaceChildren(createCheckBadge(), heading, text, createHomeLink());
    status.focus(); // the form is gone, so move focus to the message
}

// Shows an error (reasoning provided by the server) with a mailto link as the fallback
function showFailure(reason = "Sorry, your message couldn't be sent right now. Please try again.") {
    const link = document.createElement('a');
    link.href = `mailto:${EMAIL_ADDRESS}`;
    link.textContent = EMAIL_ADDRESS;
    const text = document.createElement('p');
    text.append(`${reason} You can also email me at `, link, '.');

    const alert = document.createElement('div');
    alert.className = 'alert alert-error';
    alert.append(text);

    status.className = 'form-status'; // the form stays for a retry; the link sits below the error
    status.replaceChildren(alert, createHomeLink());
}

/**
 * Posts the validated contact form fields to the contact API.
 * @param {Record<string, string>} data - The form fields to send.
 * @returns {Promise<void>} Resolves when the request succeeds; rejects on failure, with the
 *   server's message and field errors attached for a 400 (invalid fields) or 429 (too many messages).
 */
async function sendMessage(data) {
    const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
        const error = new Error(`Contact API responded ${response.status}`);
        if (response.status === 400 || response.status === 429) {
            const body = await response.json().catch(() => ({}));
            error.serverMessage = body.error;
            error.fields = body.fields;
        }
        throw error;
    }
}

/**
 * Validates the contact form and submits it, displaying success or failure feedback.
 * @param {SubmitEvent} event - The form submission event.
 * @returns {Promise<void>} Resolves when validation and submission handling are complete.
 */
async function handleSubmit(event) {
    event.preventDefault();

    const results = fields.map(checkField);

    if (results.includes(false)) {
        const firstInvalidIndex = results.indexOf(false);
        fields[firstInvalidIndex].input.focus();
        return;
    }

    const name = fields[0].input.value.trim();

    // Trimmed values, plus the honeypot: the server quietly drops messages that filled it in
    const data = Object.fromEntries(fields.map(({ input }) => [input.name, input.value.trim()]));
    data.website = honeypot.value;

    setSending(true);
    status.replaceChildren(); // Clear an earlier error
    try {
        await sendMessage(data);
        showSuccess(name);
    } catch (error) {
        console.error(error);
        // The server's field errors go under their fields, like the browser's own checks
        fields.forEach((field) => {
            const message = error.fields?.[field.input.name];
            if (message) showError(field, message);
        });
        showFailure(error.serverMessage);
    } finally {
        setSending(false);
    }
}

// Live "It's 3:05 PM in Boston." line
function updateBostonTime() {
    bostonTime.textContent = `It's ${bostonFormatter.format(new Date())} in Boston.`;
}

// JS validates the form, so turn off the browser's messages (without JS, CSS hides the form)
form.noValidate = true;

form.addEventListener('submit', handleSubmit);
messageInput.addEventListener('input', updateMessageCount);
updateMessageCount();

fields.forEach((field) => {
    // Check when the visitor leaves a field
    field.input.addEventListener('blur', () => checkField(field));

    // Once a field shows an error, re-check as they type so it clears as soon as it's fixed
    field.input.addEventListener('input', () => {
        if (field.input.getAttribute('aria-invalid') === 'true') {
            checkField(field);
        }
    });
});

updateBostonTime();
bostonTime.hidden = false;
setInterval(updateBostonTime, 30000);
