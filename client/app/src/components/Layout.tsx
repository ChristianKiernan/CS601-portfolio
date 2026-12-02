/*
 * Shell around every route: skip link, header, <main>, footer.
 * On a client-side route change, focus moves to the new page's h1 so screen-reader
 * and keyboard users start at the new content (a full page load does this for free).
 */
import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

export default function Layout() {
  const { pathname } = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false; // initial load: leave focus where the browser puts it
      return;
    }
    document.querySelector<HTMLElement>('main h1')?.focus();
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
