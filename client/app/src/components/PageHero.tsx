/*
 * The centered hero every inner page starts with: optional eyebrow, h1, and an intro
 * line (styles: .page-hero in components.css). Also sets the document title, since
 * the app is a single HTML page.
 */
import { useEffect, type ReactNode } from 'react';

type PageHeroProps = {
  eyebrow?: string; // small label above the title; leave out when it would repeat the title
  title: string;
  children?: ReactNode; // the intro line
};

export default function PageHero({ eyebrow, title, children }: PageHeroProps) {
  useEffect(() => {
    document.title = `${title} | Christian Kiernan`;
  }, [title]);

  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 id="page-title" tabIndex={-1}>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}