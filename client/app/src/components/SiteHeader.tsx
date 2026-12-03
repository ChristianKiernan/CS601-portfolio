/*
 * Same markup and classes as the main pages' header, so layout.css styles both.
 * Links to the plain-HTML pages are ordinary <a> tags (full page loads);
 * Projects, Learning Log and Admin are NavLinks, which set aria-current="page" when active.
 */
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import Icon from './Icon';

const BASE = import.meta.env.BASE_URL; // "/CS601-portfolio/"
const MOBILE_QUERY = '(width < 37.5em)';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the menu after navigating
  useEffect(() => setMenuOpen(false), [pathname]);

  // Escape closes the menu; growing past 600px resets it
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const media = window.matchMedia(MOBILE_QUERY);
    const onResize = () => setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    media.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      media.removeEventListener('change', onResize);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a href={BASE} className="logo">
          <Icon id="monogram" className="logo-mark" />
          <span className="logo-text">Christian Kiernan</span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="nav-list"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon id="menu" className="icon icon-menu" />
            <Icon id="close" className="icon icon-close" />
            <span className="visually-hidden">Menu</span>
          </button>
          <ul className="nav-list" id="nav-list" role="list">
            <li><a href={BASE}>Home</a></li>
            <li><a href={`${BASE}journey.html`}>Journey</a></li>
            <li><a href={`${BASE}resume.html`}>Resume</a></li>
            <li><NavLink to="/app/projects">Projects</NavLink></li>
            <li><NavLink to="/app/log">Learning Log</NavLink></li>
            <li><a href={`${BASE}contact.html`}>Contact</a></li>
            <li><NavLink to="/app/login">Admin</NavLink></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
