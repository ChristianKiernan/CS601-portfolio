// Shared entry point for every main page.
import { initMenu } from './nav.js';

initMenu();

// Footer year
document.querySelectorAll('.js-year').forEach((el) => {
    el.textContent = new Date().getFullYear();
});
