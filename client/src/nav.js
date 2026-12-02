/*
 * Mobile menu (under 600px). CSS shows the list when the button has
 * aria-expanded="true", so this module only flips that attribute.
 */

const MOBILE_QUERY = window.matchMedia('(width < 37.5em)');

export function initMenu() {
    const button = document.querySelector('.menu-toggle');
    if (!button) return;

    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    const setOpen = (open) => button.setAttribute('aria-expanded', String(open));

    button.addEventListener('click', () => setOpen(!isOpen()));

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) {
            setOpen(false);
            button.focus();
        }
    });

    // Growing past 600px hides the button; reset so the menu isn't stuck open later
    MOBILE_QUERY.addEventListener('change', () => setOpen(false));
}
