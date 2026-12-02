// Shared entry point for every main page.
import { initMenu } from './nav.js';

initMenu();

// Footer year. The HTML already says 2026, so it's correct with JS off too.
document.querySelectorAll('.js-year').forEach((el) => {
    el.textContent = new Date().getFullYear();
});
